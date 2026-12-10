import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { NOT_CONFIGURED, type AdminResult } from "@/lib/admin/data";
import type { Position, PositionGroup, PositionWithGroup } from "@/lib/types";

function failWith(message: string, hint?: string) {
  return { ok: false as const, message, detail: hint };
}

const POSITION_SELECT =
  "id, key, name, group_id, card_style, sort_order, is_active, created_at, updated_at, " +
  "position_groups (id, name, role, permissions, card_theme_id)";

/** Nhóm quyền — đọc được cho mọi nhân sự (RLS: is_staff). */
export async function getPositionGroups(
  activeOnly = false,
): Promise<AdminResult<PositionGroup>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  let query = supabase.from("position_groups").select("*").order("sort_order");
  if (activeOnly) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error) return failWith("Không đọc được nhóm quyền.", error.message);
  return { ok: true, rows: (data ?? []) as PositionGroup[] };
}

/** Chức vụ kèm nhóm quyền. */
export async function getPositions(
  activeOnly = false,
): Promise<AdminResult<PositionWithGroup>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  let query = supabase
    .from("positions")
    .select(POSITION_SELECT)
    .order("sort_order");
  if (activeOnly) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error) return failWith("Không đọc được danh mục chức vụ.", error.message);
  return { ok: true, rows: (data ?? []) as unknown as PositionWithGroup[] };
}

/** Một chức vụ theo id (kèm nhóm quyền). */
export async function getPosition(
  id: string,
): Promise<PositionWithGroup | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("positions")
    .select(POSITION_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as unknown as PositionWithGroup;
}

/** Số tài khoản đang gắn mỗi chức vụ (để cảnh báo trước khi xoá). */
export async function getPositionUsage(): Promise<Record<string, number>> {
  if (!isSupabaseConfigured) return {};
  const supabase = await createClient();
  if (!supabase) return {};

  const { data, error } = await supabase.from("profiles").select("position_id");
  if (error || !data) return {};

  const counts: Record<string, number> = {};
  for (const row of data as { position_id: string | null }[]) {
    if (!row.position_id) continue;
    counts[row.position_id] = (counts[row.position_id] ?? 0) + 1;
  }
  return counts;
}

/** Bản đồ id → chức vụ, dùng khi dựng danh sách thẻ. */
export function indexPositions(rows: Position[]): Map<string, PositionWithGroup> {
  return new Map((rows as PositionWithGroup[]).map((p) => [p.id, p]));
}
