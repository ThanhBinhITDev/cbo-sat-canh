import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CARD_PUBLIC_CLOSED,
  isCardLogoKey,
  isCardPaletteKey,
  normalizeCardPublicEnabled,
} from "@/lib/card/config";
import { isCardMotif, isCardSize, isCardStyle } from "@/lib/card/model";
import {
  cleanCardText,
  isValidClientKey,
  removeCardAvatar,
  uploadCardAvatar,
} from "@/lib/card/request-utils";
import { getSettings } from "@/lib/settings";
import { cleanupRateLimits, getClientIp, rateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";

export const runtime = "nodejs";

type Body = {
  fullName?: unknown;
  position?: unknown;
  employeeCode?: unknown;
  avatarDataUrl?: unknown;
  avatarUrl?: unknown;
  clientKey?: unknown;
  logoKey?: unknown;
  cardStyle?: unknown;
  size?: unknown;
  paletteKey?: unknown;
  motif?: unknown;
  website?: unknown;
  captchaToken?: unknown;
};

function bad(message: string, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  cleanupRateLimits();

  const ip = getClientIp(request);
  const limit = rateLimit(`card-request:${ip}`, 4, 10 * 60 * 1000);
  if (!limit.ok) {
    return bad(
      `Bạn gửi quá nhanh. Vui lòng thử lại sau ${limit.retryAfterSec} giây.`,
      429,
    );
  }

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return bad("Dữ liệu gửi lên không hợp lệ.");
  }

  if (CARD_PUBLIC_CLOSED) {
    return bad("Trang tạo thẻ đã ngừng hoạt động.", 403);
  }

  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  if (!isValidClientKey(body.clientKey)) {
    return bad("Không xác định được thiết bị gửi. Vui lòng tải lại trang.");
  }

  const fullName = cleanCardText(body.fullName, 150);
  const position = cleanCardText(body.position, 150);
  const employeeCode = cleanCardText(body.employeeCode, 30);
  if (fullName.length < 2) return bad("Vui lòng nhập họ và tên hợp lệ.");
  if (!isCardStyle(body.cardStyle)) return bad("Kiểu thẻ không hợp lệ.");
  if (!isCardSize(body.size)) return bad("Kích thước thẻ không hợp lệ.");
  if (!isCardPaletteKey(body.paletteKey)) return bad("Bảng màu không hợp lệ.");
  const motif = isCardMotif(body.motif) ? body.motif : "circles";

  const settings = await getSettings();
  if (!normalizeCardPublicEnabled(settings.card_public_enabled)) {
    return bad("Trang tạo thẻ đang tạm ngưng. Vui lòng thử lại sau.", 403);
  }
  if (!isCardLogoKey(settings.brand, body.logoKey)) {
    return bad("Logo phải chọn từ cấu hình giao diện của hệ thống.");
  }

  const captchaSiteKey = process.env.TURNSTILE_SITE_KEY?.trim();
  const captchaSecretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (captchaSiteKey || captchaSecretKey) {
    if (!captchaSiteKey || !captchaSecretKey) {
      return bad("Hệ thống bảo vệ spam chưa sẵn sàng. Vui lòng thử lại sau.", 503);
    }
    const captchaToken =
      typeof body.captchaToken === "string" ? body.captchaToken.trim() : "";
    if (!captchaToken) {
      return bad("Vui lòng xác nhận bạn không phải robot.", 400);
    }
    const verification = await verifyTurnstile(captchaToken, ip);
    if (!verification.success) {
      console.warn("[card-request] captcha failed:", verification.errorCodes.join(","));
      return bad("Xác thực captcha không hợp lệ. Vui lòng thử lại.", 400);
    }
  }

  const admin = createAdminClient();
  if (!admin) return bad("Hệ thống chưa sẵn sàng nhận thẻ. Vui lòng thử lại sau.", 503);

  const byKey = await admin
    .from("card_requests")
    .select("id, avatar_url")
    .eq("client_key", body.clientKey)
    .maybeSingle();

  let existing = byKey.data;
  if (!existing && employeeCode) {
    const byCode = await admin
      .from("card_requests")
      .select("id, avatar_url")
      .eq("employee_code", employeeCode)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    existing = byCode.data ?? null;
  }
  if (!existing) {
    const byName = await admin
      .from("card_requests")
      .select("id, avatar_url")
      .eq("full_name", fullName)
      .is("client_key", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    existing = byName.data ?? null;
  }

  const uploaded = await uploadCardAvatar(admin, body.avatarDataUrl);
  if (uploaded.error) return bad(uploaded.error, 500);

  const remoteUrl = typeof body.avatarUrl === "string" ? body.avatarUrl.trim() : "";
  const avatarUrl =
    uploaded.url ??
    (/^https?:\/\/\S+$/i.test(remoteUrl) ? remoteUrl : (existing?.avatar_url ?? null));

  const record = {
    client_key: body.clientKey,
    full_name: fullName,
    position,
    employee_code: employeeCode,
    avatar_url: avatarUrl,
    logo_key: String(body.logoKey),
    card_style: body.cardStyle,
    card_size: body.size,
    palette_key: body.paletteKey,
    motif,
    status: "pending",
    review_note: null,
    reviewed_by: null,
    reviewed_at: null,
    updated_at: new Date().toISOString(),
  };

  let savedId: string | null = null;
  let saveError: string | null = null;

  if (existing) {
    const saved = await admin
      .from("card_requests")
      .update(record)
      .eq("id", existing.id)
      .select("id")
      .single();
    savedId = saved.data?.id ?? null;
    saveError = saved.error?.message ?? null;
  } else {
    const inserted = await admin
      .from("card_requests")
      .insert(record)
      .select("id")
      .single();
    if (inserted.error?.code === "23505") {
      const retried = await admin
        .from("card_requests")
        .update(record)
        .eq("client_key", body.clientKey)
        .select("id")
        .maybeSingle();
      savedId = retried.data?.id ?? null;
      saveError = retried.error?.message ?? null;
    } else {
      savedId = inserted.data?.id ?? null;
      saveError = inserted.error?.message ?? null;
    }
  }

  if (!savedId) {
    console.error("[card-request] save failed:", saveError ?? "unknown");
    return bad("Không gửi được thẻ. Vui lòng thử lại sau.", 500);
  }

  if (uploaded.url && existing?.avatar_url) {
    await removeCardAvatar(admin, existing.avatar_url);
  }

  revalidatePath("/admin/the-nhan-vien/in");
  return NextResponse.json({
    ok: true,
    id: savedId,
    updated: Boolean(existing),
  });
}
