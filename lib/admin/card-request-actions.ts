"use server";

import { revalidatePath } from "next/cache";
import { ActionState } from "@/lib/admin/actions";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSettings } from "@/lib/settings";
import { isCardLogoKey, isCardPaletteKey } from "@/lib/card/config";
import { isCardSize, isCardStyle, isCardMotif } from "@/lib/card/model";
import {
  cleanCardText,
  removeCardAvatar,
  uploadCardAvatar,
} from "@/lib/card/request-utils";
import type { CardRequestStatus } from "@/lib/types";

const ALLOWED: CardRequestStatus[] = ["pending", "approved", "printed", "rejected"];

function validId(value: FormDataEntryValue | null): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
}

function revalidateCardRequest(id: string) {
  revalidatePath("/admin/the-nhan-vien/in");
  revalidatePath(`/admin/the-nhan-vien/in/${id}`);
}

export async function updateCardRequestStatus(formData: FormData): Promise<ActionState> {
  try {
    await requireRole(["admin"]);
  } catch {
    return { ok: false, message: "Không có quyền thực hiện." };
  }

  const id = formData.get("id");
  const status = String(formData.get("status") ?? "") as CardRequestStatus;
  if (!validId(id) || !ALLOWED.includes(status)) {
    return { ok: false, message: "Yêu cầu không hợp lệ." };
  }

  const user = await requireRole(["admin"]);
  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Supabase chưa được cấu hình." };

  const { error } = await supabase
    .from("card_requests")
    .update({
      status,
      reviewed_by: status === "pending" ? null : user.id,
      reviewed_at: status === "pending" ? null : new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { ok: false, message: `Không cập nhật được: ${error.message}` };
  revalidateCardRequest(id);
  return { ok: true, message: "Đã cập nhật trạng thái." };
}

export async function updateCardRequestDetails(formData: FormData): Promise<ActionState> {
  try {
    await requireRole(["admin"]);
  } catch {
    return { ok: false, message: "Không có quyền thực hiện." };
  }

  const id = formData.get("id");
  if (!validId(id)) return { ok: false, message: "Yêu cầu không hợp lệ." };

  const fullName = cleanCardText(formData.get("fullName"), 150);
  const position = cleanCardText(formData.get("position"), 150);
  const employeeCode = cleanCardText(formData.get("employeeCode"), 30);
  const logoKey = String(formData.get("logoKey") ?? "");
  const cardStyle = String(formData.get("cardStyle") ?? "");
  const cardSize = String(formData.get("cardSize") ?? "");
  const paletteKey = String(formData.get("paletteKey") ?? "");
  const motifRaw = String(formData.get("motif") ?? "");
  const motif = isCardMotif(motifRaw) ? motifRaw : "circles";
  const reviewNote = cleanCardText(formData.get("reviewNote"), 500) || null;

  if (fullName.length < 2) return { ok: false, message: "Vui lòng nhập họ và tên hợp lệ." };
  if (!isCardStyle(cardStyle)) return { ok: false, message: "Kiểu thẻ không hợp lệ." };
  if (!isCardSize(cardSize)) return { ok: false, message: "Kích thước thẻ không hợp lệ." };
  if (!isCardPaletteKey(paletteKey)) return { ok: false, message: "Bảng màu không hợp lệ." };

  const settings = await getSettings();
  if (!isCardLogoKey(settings.brand, logoKey)) {
    return { ok: false, message: "Logo phải chọn từ cấu hình giao diện." };
  }

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Supabase chưa được cấu hình." };

  const { data: existing, error: readError } = await supabase
    .from("card_requests")
    .select("avatar_url")
    .eq("id", id)
    .maybeSingle();
  if (readError) return { ok: false, message: `Không đọc được thẻ: ${readError.message}` };
  if (!existing) return { ok: false, message: "Không tìm thấy yêu cầu thẻ này." };

  let avatarUrl: string | null = existing.avatar_url ?? null;
  let newAvatarUrl: string | null = null;
  const avatarDataUrl = formData.get("avatarDataUrl");
  if (typeof avatarDataUrl === "string" && avatarDataUrl.trim() !== "") {
    const admin = createAdminClient();
    if (!admin) return { ok: false, message: "Chưa cấu hình SUPABASE_SECRET_KEY để đổi ảnh." };
    const uploaded = await uploadCardAvatar(admin, avatarDataUrl);
    if (uploaded.error) return { ok: false, message: uploaded.error };
    if (uploaded.url) {
      avatarUrl = uploaded.url;
      newAvatarUrl = uploaded.url;
    }
  }

  const { error } = await supabase
    .from("card_requests")
    .update({
      full_name: fullName,
      position,
      employee_code: employeeCode,
      avatar_url: avatarUrl,
      logo_key: logoKey,
      card_style: cardStyle,
      card_size: cardSize,
      palette_key: paletteKey,
      motif,
      review_note: reviewNote,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { ok: false, message: `Không lưu được thẻ: ${error.message}` };

  if (newAvatarUrl && existing.avatar_url) {
    const admin = createAdminClient();
    if (admin) await removeCardAvatar(admin, existing.avatar_url);
  }

  revalidateCardRequest(id);
  return { ok: true, message: "Đã cập nhật thẻ." };
}

export async function updateCardRequestSizes(formData: FormData): Promise<ActionState> {
  try {
    await requireRole(["admin"]);
  } catch {
    return { ok: false, message: "Không có quyền thực hiện." };
  }

  const ids = formData.getAll("ids").filter(validId) as string[];
  const size = String(formData.get("size") ?? "");
  if (ids.length === 0) return { ok: false, message: "Chọn ít nhất một thẻ để đổi kích thước." };
  if (!isCardSize(size)) return { ok: false, message: "Kích thước thẻ không hợp lệ." };

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Supabase chưa được cấu hình." };

  const { error } = await supabase
    .from("card_requests")
    .update({ card_size: size, updated_at: new Date().toISOString() })
    .in("id", ids);

  if (error) return { ok: false, message: `Không đổi được kích thước: ${error.message}` };

  revalidatePath("/admin/the-nhan-vien/in");
  for (const id of ids) revalidatePath(`/admin/the-nhan-vien/in/${id}`);
  return { ok: true, message: `Đã đổi kích thước ${ids.length} thẻ.` };
}

export async function deleteCardRequest(formData: FormData): Promise<ActionState> {
  try {
    await requireRole(["admin"]);
  } catch {
    return { ok: false, message: "Không có quyền thực hiện." };
  }

  const id = formData.get("id");
  if (!validId(id)) return { ok: false, message: "Yêu cầu không hợp lệ." };

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Supabase chưa được cấu hình." };

  const { data: existing, error: readError } = await supabase
    .from("card_requests")
    .select("avatar_url")
    .eq("id", id)
    .maybeSingle();
  if (readError) return { ok: false, message: `Không đọc được thẻ: ${readError.message}` };
  if (!existing) return { ok: false, message: "Không tìm thấy yêu cầu thẻ này." };

  const { error } = await supabase.from("card_requests").delete().eq("id", id);
  if (error) return { ok: false, message: `Không xoá được thẻ: ${error.message}` };

  if (existing.avatar_url) {
    const admin = createAdminClient();
    if (admin) await removeCardAvatar(admin, existing.avatar_url);
  }

  revalidateCardRequest(id);
  return { ok: true, message: "Đã xoá thẻ." };
}
