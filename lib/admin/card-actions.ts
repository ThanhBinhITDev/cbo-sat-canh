"use server";

import { revalidatePath } from "next/cache";
import { requireRole, AuthError } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isCardSize, isCardStyle, isCardMotif } from "@/lib/card/model";
import type { ActionState } from "@/lib/admin/actions";

function text(v: FormDataEntryValue | null, max = 200) {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

function fail(message: string): ActionState {
  return { ok: false, message };
}

function authMessage(e: unknown): ActionState {
  if (e instanceof AuthError) {
    return {
      ok: false,
      message:
        e.code === "forbidden"
          ? "Bạn không có quyền thực hiện thao tác này."
          : "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    };
  }
  const detail = e instanceof Error ? e.message : String(e);
  console.error("[card:save]", e);
  return { ok: false, message: `Không lưu được thẻ: ${detail.slice(0, 200)}` };
}

/**
 * Lưu thẻ nhân viên. Thành viên sửa thẻ của mình; admin sửa được thẻ
 * của bất kỳ ai (profile_id gửi kèm). Ảnh đại diện dùng chung với hồ sơ.
 */
export async function saveMemberCard(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireRole(["admin", "editor", "collaborator"]);
    if (!user.profile) return fail("Bạn không có quyền thực hiện thao tác này.");

    const targetId = text(formData.get("profile_id"), 64) || user.id;
    const isAdmin = user.profile.role === "admin";
    if (targetId !== user.id && !isAdmin) {
      return fail("Bạn chỉ sửa được thẻ của chính mình.");
    }

    const displayName = text(formData.get("display_name"), 150);
    const position = text(formData.get("position"), 150);
    const employeeCode = text(formData.get("employee_code"), 30);
    const joinedOn = text(formData.get("joined_on"), 10);
    const rawSize = text(formData.get("card_size"), 20);
    const rawStyle = text(formData.get("card_style"), 20);
    const rawMotif = text(formData.get("motif"), 20);
    const logoField = formData.get("logo_url");
    const logoUrl = isAdmin && typeof logoField === "string" ? logoField.trim() : undefined;
    if (logoUrl && !/^https?:\/\//i.test(logoUrl)) {
      return fail("Đường dẫn logo không hợp lệ.");
    }

    if (joinedOn && !/^\d{4}-\d{2}-\d{2}$/.test(joinedOn)) {
      return fail("Ngày tham gia không hợp lệ.");
    }

    const cardSize = isCardSize(rawSize) ? rawSize : "standard";
    const cardStyle =
      rawStyle === "auto" || isCardStyle(rawStyle) ? rawStyle : "auto";
    const cardMotif = isCardMotif(rawMotif) ? rawMotif : "circles";

    const supabase = await createClient();
    if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

    const { error } = await supabase.from("member_cards").upsert(
      {
        profile_id: targetId,
        display_name: displayName || null,
        position: position || null,
        employee_code: employeeCode || null,
        joined_on: joinedOn || null,
        card_size: cardSize,
        card_style: cardStyle,
        motif: cardMotif,
        ...(logoUrl !== undefined ? { logo_url: logoUrl || null } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "profile_id" },
    );

    if (error) {
      if (/does not exist|schema cache|relation/i.test(error.message)) {
        return fail("Bảng member_cards chưa tồn tại — hãy chạy migration mới nhất.");
      }
      return fail(`Không lưu được thẻ: ${error.message}`);
    }

    revalidatePath("/admin/the-nhan-vien");
    revalidatePath("/admin/ho-so");
    revalidatePath("/feed/the");
    if (isAdmin) revalidatePath(`/admin/the-nhan-vien/${targetId}`);
    return { ok: true, message: "Đã lưu thẻ nhân viên." };
  } catch (e) {
    return authMessage(e);
  }
}