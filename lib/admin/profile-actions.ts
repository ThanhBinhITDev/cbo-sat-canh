"use server";

import { revalidatePath } from "next/cache";
import { requireRole, AuthError } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/admin/actions";

const PATH = "/admin/trang-ca-nhan";

function text(v: FormDataEntryValue | null, max = 300) {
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
  console.error("[profile:save]", e);
  return { ok: false, message: `Không lưu được trang cá nhân: ${detail.slice(0, 200)}` };
}

const PHONE_RE = /^[0-9+().\-\s]{0,20}$/;

/** Chỉ nhận link http(s) hợp lệ, rỗng thì bỏ. */
function normalizeUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (!/^https?:\/\/\S+$/i.test(value)) return null;
  return value.slice(0, 500);
}

/** Thành viên cập nhật trang cá nhân của chính mình. */
export async function updateMyPublicProfile(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireRole(["admin", "editor", "collaborator"]);
    const supabase = await createClient();
    if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

    const bio = text(formData.get("bio"), 1000);
    const phone = text(formData.get("phone"), 20);
    const facebookRaw = text(formData.get("facebook_url"), 500);
    const zaloRaw = text(formData.get("zalo_url"), 500);

    if (!PHONE_RE.test(phone)) {
      return fail("Số điện thoại chỉ gồm chữ số và ký tự + ( ) . -");
    }
    if (facebookRaw && !normalizeUrl(facebookRaw)) {
      return fail("Link Facebook phải bắt đầu bằng http:// hoặc https://");
    }
    if (zaloRaw && !normalizeUrl(zaloRaw)) {
      return fail("Link Zalo phải bắt đầu bằng http:// hoặc https://");
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        bio: bio || null,
        phone: phone || null,
        facebook_url: normalizeUrl(facebookRaw),
        zalo_url: normalizeUrl(zaloRaw),
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      if (/does not exist|schema cache|column/i.test(error.message)) {
        return fail("Cột trang cá nhân chưa tồn tại — hãy chạy migration mới nhất.");
      }
      return fail(`Không lưu được: ${error.message}`);
    }

    revalidatePath(PATH);
    revalidatePath("/admin/ho-so");
    return { ok: true, message: "Đã lưu trang cá nhân." };
  } catch (e) {
    return authMessage(e);
  }
}
