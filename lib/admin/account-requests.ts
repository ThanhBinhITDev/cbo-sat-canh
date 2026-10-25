import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { NOT_CONFIGURED, type AdminResult } from "@/lib/admin/data";
import type { AccountRequest } from "@/lib/types";

function failWith(message: string, hint?: string) {
  return { ok: false as const, message, detail: hint };
}

/** Toàn bộ đơn đăng ký (admin — RLS chặn người khác). */
export async function getAccountRequests(): Promise<AdminResult<AccountRequest>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("account_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return failWith("Không đọc được danh sách đơn đăng ký.", error.message);
  return { ok: true, rows: (data ?? []) as AccountRequest[] };
}

/** Đếm số đơn đang chờ, dùng cho badge trên menu. */
export async function countPendingRequests(): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const supabase = await createClient();
  if (!supabase) return 0;

  const { count } = await supabase
    .from("account_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");

  return count ?? 0;
}
