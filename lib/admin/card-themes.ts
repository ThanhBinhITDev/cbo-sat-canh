import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { NOT_CONFIGURED, type AdminResult } from "@/lib/admin/data";
import type { CardTheme } from "@/lib/types";

function failWith(message: string, hint?: string) {
  return { ok: false as const, message, detail: hint };
}

const CARD_THEME_SELECT =
  "id, key, name, primary_color, dark_color, accent_color, logo_url, sort_order, is_active, created_at, updated_at";

export async function getCardThemes(
  activeOnly = false,
): Promise<AdminResult<CardTheme>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  let query = supabase
    .from("card_themes")
    .select(CARD_THEME_SELECT)
    .order("sort_order")
    .order("name");
  if (activeOnly) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error) return failWith("Không đọc được nhóm thẻ.", error.message);
  return { ok: true, rows: (data ?? []) as CardTheme[] };
}

export async function getCardThemeById(id: string): Promise<CardTheme | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("card_themes")
    .select(CARD_THEME_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as CardTheme;
}

export function indexCardThemes(rows: CardTheme[]): Map<string, CardTheme> {
  const map = new Map<string, CardTheme>();
  for (const row of rows) map.set(row.id, row);
  return map;
}
