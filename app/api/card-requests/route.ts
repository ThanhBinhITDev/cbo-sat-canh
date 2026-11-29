import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  isCardLogoKey,
  isCardPaletteKey,
  normalizeCardPublicEnabled,
} from "@/lib/card/config";
import { isCardStyle } from "@/lib/card/model";
import {
  cleanCardText,
  isValidClientKey,
  removeCardAvatar,
  uploadCardAvatar,
} from "@/lib/card/request-utils";
import { getSettings } from "@/lib/settings";
import { cleanupRateLimits, getClientIp, rateLimit } from "@/lib/rate-limit";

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
  paletteKey?: unknown;
  website?: unknown;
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
  if (!isCardPaletteKey(body.paletteKey)) return bad("Bảng màu không hợp lệ.");

  const settings = await getSettings();
  if (!normalizeCardPublicEnabled(settings.card_public_enabled)) {
    return bad("Trang tạo thẻ đang tạm ngưng. Vui lòng thử lại sau.", 403);
  }
  if (!isCardLogoKey(settings.brand, body.logoKey)) {
    return bad("Logo phải chọn từ cấu hình giao diện của hệ thống.");
  }

  const admin = createAdminClient();
  if (!admin) return bad("Hệ thống chưa sẵn sàng nhận thẻ. Vui lòng thử lại sau.", 503);

  const { data: existing } = await admin
    .from("card_requests")
    .select("id, avatar_url")
    .eq("client_key", body.clientKey)
    .maybeSingle();

  const uploaded = await uploadCardAvatar(admin, body.avatarDataUrl);
  if (uploaded.error) return bad(uploaded.error, 500);

  const remoteUrl = typeof body.avatarUrl === "string" ? body.avatarUrl.trim() : "";
  const avatarUrl =
    uploaded.url ??
    (/^https?:\/\/\S+$/i.test(remoteUrl) ? remoteUrl : (existing?.avatar_url ?? null));

  const { data, error } = await admin
    .from("card_requests")
    .upsert({
      client_key: body.clientKey,
      full_name: fullName,
      position,
      employee_code: employeeCode,
      avatar_url: avatarUrl,
      logo_key: String(body.logoKey),
      card_style: body.cardStyle,
      palette_key: body.paletteKey,
      status: "pending",
      review_note: null,
      reviewed_by: null,
      reviewed_at: null,
      updated_at: new Date().toISOString(),
    }, { onConflict: "client_key" })
    .select("id")
    .single();

  if (error || !data) {
    console.error("[card-request] upsert failed:", error?.message ?? "unknown");
    return bad("Không gửi được thẻ. Vui lòng thử lại sau.", 500);
  }

  if (uploaded.url && existing?.avatar_url) {
    await removeCardAvatar(admin, existing.avatar_url);
  }

  revalidatePath("/admin/the-nhan-vien/in");
  return NextResponse.json({
    ok: true,
    id: data.id,
    updated: Boolean(existing),
  });
}
