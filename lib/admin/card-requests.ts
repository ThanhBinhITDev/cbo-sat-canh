import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { NOT_CONFIGURED, type AdminResult } from "@/lib/admin/data";
import type { CardRequest } from "@/lib/types";

function failWith(message: string, hint?: string) {
  return { ok: false as const, message, detail: hint };
}

export async function getCardRequests(): Promise<AdminResult<CardRequest>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("card_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return failWith("Không đọc được danh sách thẻ gửi về.", error.message);
  return { ok: true, rows: (data ?? []) as CardRequest[] };
}

export async function getCardRequest(id: string): Promise<AdminResult<CardRequest>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("card_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return failWith("Không đọc được chi tiết thẻ.", error.message);
  if (!data) return failWith("Không tìm thấy yêu cầu thẻ này.");
  return { ok: true, rows: [data as CardRequest] };
}

export async function countPendingCardRequests(): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const supabase = await createClient();
  if (!supabase) return 0;

  const { count } = await supabase
    .from("card_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");

  return count ?? 0;
}
