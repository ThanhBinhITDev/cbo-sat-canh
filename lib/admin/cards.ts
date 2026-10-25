import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { NOT_CONFIGURED, type AdminResult } from "@/lib/admin/data";
import type { MemberCard } from "@/lib/types";

function failWith(message: string, hint?: string) {
  return { ok: false as const, message, detail: hint };
}

/** Thẻ nhân viên của chính người dùng hiện tại (RLS: own or admin). */
export async function getMyCard(profileId: string): Promise<MemberCard | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("member_cards")
    .select("*")
    .eq("profile_id", profileId)
    .maybeSingle();

  if (error) return null;
  return (data as MemberCard | null) ?? null;
}

/** Toàn bộ thẻ đã cấu hình (chỉ admin đọc được qua RLS). */
export async function getCardsAdmin(): Promise<AdminResult<MemberCard>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("member_cards")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) return failWith("Không đọc được danh sách thẻ nhân viên.", error.message);
  return { ok: true, rows: (data ?? []) as MemberCard[] };
}

/** Thẻ của một người cụ thể (admin xem/sửa). */
export async function getCardOf(profileId: string): Promise<MemberCard | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("member_cards")
    .select("*")
    .eq("profile_id", profileId)
    .maybeSingle();

  if (error) return null;
  return (data as MemberCard | null) ?? null;
}