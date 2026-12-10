"use server";

import { revalidatePath } from "next/cache";
import { requireRole, AuthError } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/slug";
import { PERMISSION_OPTIONS, type CardStyle, type Role } from "@/lib/types";
import type { ActionState } from "@/lib/admin/actions";

const PATH = "/admin/chuc-vu";
const ROLES: Role[] = ["admin", "editor", "collaborator"];
const VALID_PERMISSIONS = new Set<string>(PERMISSION_OPTIONS.map((p) => p.key));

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
  console.error("[positions]", e);
  return { ok: false, message: `Không thực hiện được: ${detail.slice(0, 200)}` };
}

/** Chỉ admin quản lý danh mục chức vụ / nhóm quyền. */
async function requireAdmin() {
  return requireRole(["admin"]);
}

type SupabaseServer = NonNullable<Awaited<ReturnType<typeof createClient>>>;

/**
 * Mã (key) chỉ dùng cho kỹ thuật nên khi thêm mới, nếu mã tự sinh bị trùng
 * thì tự thêm hậu tố `-2`, `-3`… thay vì chặn người dùng.
 */
async function uniqueKey(
  supabase: SupabaseServer,
  table: "positions" | "position_groups",
  base: string,
): Promise<string> {
  const root = base.replace(/-\d+$/, "") || "muc";
  for (let n = 1; n <= 50; n += 1) {
    const candidate = n === 1 ? root : `${root}-${n}`;
    const { data } = await supabase
      .from(table)
      .select("id")
      .eq("key", candidate)
      .maybeSingle();
    if (!data) return candidate;
  }
  return `${root}-${Date.now()}`;
}

function readPermissions(formData: FormData): string[] {
  return formData
    .getAll("permissions")
    .map((v) => String(v))
    .filter((v) => VALID_PERMISSIONS.has(v));
}

function revalidateAll() {
  revalidatePath(PATH);
  revalidatePath("/admin/the-nhan-vien");
  revalidatePath("/admin/tai-khoan");
  revalidatePath("/admin", "layout");
}

/* ------------------------------------------------------------------ *
 * Nhóm quyền
 * ------------------------------------------------------------------ */

export async function savePositionGroup(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireAdmin();
  } catch (e) {
    return authMessage(e);
  }

  const id = text(formData.get("id"), 64);
  const name = text(formData.get("name"), 120);
  const description = text(formData.get("description"), 400);
  const role = text(formData.get("role"), 20) as Role;
  const canManage = formData.get("can_manage_tasks") !== null;
  const sortOrder = Number(text(formData.get("sort_order"), 10)) || 0;
  const permissions = readPermissions(formData);

  if (!name) return fail("Vui lòng nhập tên nhóm quyền.");
  if (!ROLES.includes(role)) return fail("Vai trò hệ thống không hợp lệ.");

  const key = text(formData.get("key"), 60) || slugify(name);
  if (!key) return fail("Không tạo được mã nhóm quyền.");

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  const rawTheme = text(formData.get("card_theme_id"), 64);
  const canUseTheme = formData.get("card_theme_id") !== null;

  const row = {
    key: id ? key : await uniqueKey(supabase, "position_groups", key),
    name,
    description: description || null,
    role,
    can_manage_tasks: canManage,
    permissions,
    sort_order: sortOrder,
    is_active: formData.get("is_active") !== null,
    updated_at: new Date().toISOString(),
    ...(canUseTheme ? { card_theme_id: rawTheme || null } : {}),
  };

  const { error } = id
    ? await supabase.from("position_groups").update(row).eq("id", id)
    : await supabase.from("position_groups").insert(row);

  if (error) {
    if (/duplicate|unique/i.test(error.message)) {
      return fail("Mã nhóm quyền đã tồn tại — chọn mã khác.");
    }
    return fail(`Không lưu được nhóm quyền: ${error.message}`);
  }

  revalidateAll();
  return { ok: true, message: id ? "Đã cập nhật nhóm quyền." : "Đã thêm nhóm quyền." };
}

export async function deletePositionGroup(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireAdmin();
  } catch (e) {
    return authMessage(e);
  }

  const id = text(formData.get("id"), 64);
  if (!id) return fail("Thiếu mã nhóm quyền.");

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  const { count } = await supabase
    .from("positions")
    .select("id", { count: "exact", head: true })
    .eq("group_id", id);
  if (count && count > 0) {
    return fail(
      `Nhóm này còn ${count} chức vụ. Chuyển hoặc xoá các chức vụ đó trước.`,
    );
  }

  const { error } = await supabase.from("position_groups").delete().eq("id", id);
  if (error) return fail(`Không xoá được nhóm quyền: ${error.message}`);

  revalidateAll();
  return { ok: true, message: "Đã xoá nhóm quyền." };
}

/* ------------------------------------------------------------------ *
 * Chức vụ
 * ------------------------------------------------------------------ */

export async function savePosition(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireAdmin();
  } catch (e) {
    return authMessage(e);
  }

  const id = text(formData.get("id"), 64);
  const name = text(formData.get("name"), 150);
  const groupId = text(formData.get("group_id"), 64);
  const cardStyle = text(formData.get("card_style"), 20) as CardStyle;
  const sortOrder = Number(text(formData.get("sort_order"), 10)) || 0;

  if (!name) return fail("Vui lòng nhập tên chức vụ.");
  if (!groupId) return fail("Vui lòng chọn nhóm quyền.");
  if (!["executive", "member"].includes(cardStyle)) {
    return fail("Kiểu thẻ không hợp lệ.");
  }

  const key = text(formData.get("key"), 60) || slugify(name);
  if (!key) return fail("Không tạo được mã chức vụ.");

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  const { data: group } = await supabase
    .from("position_groups")
    .select("id")
    .eq("id", groupId)
    .maybeSingle();
  if (!group) return fail("Nhóm quyền không tồn tại.");

  const row = {
    key: id ? key : await uniqueKey(supabase, "positions", key),
    name,
    group_id: groupId,
    card_style: cardStyle,
    sort_order: sortOrder,
    is_active: formData.get("is_active") !== null,
    updated_at: new Date().toISOString(),
  };

  const { error } = id
    ? await supabase.from("positions").update(row).eq("id", id)
    : await supabase.from("positions").insert(row);

  if (error) {
    if (/duplicate|unique/i.test(error.message)) {
      return fail("Mã chức vụ đã tồn tại — chọn mã khác.");
    }
    return fail(`Không lưu được chức vụ: ${error.message}`);
  }

  revalidateAll();
  return { ok: true, message: id ? "Đã cập nhật chức vụ." : "Đã thêm chức vụ." };
}

export async function deletePosition(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireAdmin();
  } catch (e) {
    return authMessage(e);
  }

  const id = text(formData.get("id"), 64);
  if (!id) return fail("Thiếu mã chức vụ.");

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("position_id", id);
  if (count && count > 0) {
    return fail(
      `Còn ${count} tài khoản đang giữ chức vụ này. Gán chức vụ khác cho họ trước khi xoá.`,
    );
  }

  const { error } = await supabase.from("positions").delete().eq("id", id);
  if (error) return fail(`Không xoá được chức vụ: ${error.message}`);

  revalidateAll();
  return { ok: true, message: "Đã xoá chức vụ." };
}

/* ------------------------------------------------------------------ *
 * Gán chức vụ cho tài khoản
 * ------------------------------------------------------------------ */

/**
 * Đổi chức vụ của một tài khoản. Chức vụ quyết định nhóm quyền, nên
 * vai trò hệ thống + cờ can_manage_tasks được đồng bộ theo nhóm đó.
 */
export async function updateAccountPosition(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireAdmin();
  } catch (e) {
    return authMessage(e);
  }

  const profileId = text(formData.get("profile_id"), 64);
  const positionId = text(formData.get("position_id"), 64);
  if (!profileId) return fail("Thiếu mã tài khoản.");

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  if (!positionId) {
    const { error } = await supabase
      .from("profiles")
      .update({ position_id: null, updated_at: new Date().toISOString() })
      .eq("id", profileId);
    if (error) return fail(`Không gỡ được chức vụ: ${error.message}`);
    revalidateAll();
    return { ok: true, message: "Đã gỡ chức vụ." };
  }

  const { data: position, error: posErr } = await supabase
    .from("positions")
    .select("id, name, position_groups (role, can_manage_tasks)")
    .eq("id", positionId)
    .maybeSingle();
  if (posErr || !position) return fail("Chức vụ không tồn tại.");

  const group = (position as unknown as {
    position_groups: { role: Role; can_manage_tasks: boolean } | null;
  }).position_groups;

  // Tài khoản đang là admin thì giữ nguyên quyền admin khi đổi chức vụ —
  // chức vụ chỉ quyết định quyền cho thành viên/ban, không tự hạ cấp admin.
  const { data: current } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", profileId)
    .maybeSingle();
  const keepAdmin = current?.role === "admin";

  const patch: Record<string, unknown> = {
    position_id: positionId,
    updated_at: new Date().toISOString(),
  };
  if (group) {
    patch.role = keepAdmin && group.role !== "admin" ? "admin" : group.role;
    patch.can_manage_tasks = group.can_manage_tasks;
  }

  const { error } = await supabase.from("profiles").update(patch).eq("id", profileId);
  if (error) return fail(`Không gán được chức vụ: ${error.message}`);

  revalidateAll();
  return {
    ok: true,
    message: keepAdmin
      ? "Đã cập nhật chức vụ. Tài khoản quản trị vẫn giữ quyền admin."
      : "Đã cập nhật chức vụ và quyền tương ứng.",
  };
}