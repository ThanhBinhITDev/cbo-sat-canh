"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export type CardThemeActionState =
  | { ok: true }
  | { ok: false; message: string; detail?: string };

function slugKey(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

function hex(v: string) {
  if (!/^#([0-9a-fA-F]{6})$/.test(v.trim())) return null;
  return v.trim().toUpperCase();
}

function cleanUrl(v: FormDataEntryValue | null) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return s || null;
}

function parseGroupIds(formData: FormData): string[] {
  const ids = formData.getAll("group_ids");
  const out = new Set<string>();
  for (const id of ids) {
    if (typeof id === "string" && id.trim()) out.add(id.trim());
  }
  return [...out];
}

export async function saveCardTheme(
  formData: FormData,
): Promise<CardThemeActionState> {
  const me = await getSessionUser();
  if (!me?.profile || me.profile.role !== "admin") {
    return { ok: false, message: "Chỉ quản trị viên mới có thể cập nhật nhóm thẻ." };
  }
  if (!isSupabaseConfigured) {
    return { ok: false, message: "Chưa cấu hình Supabase." };
  }
  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Không kết nối được Supabase." };

  const id = (formData.get("id") as string | null)?.trim() || null;
  const name = (formData.get("name") as string | null)?.trim() || "";
  if (!name) return { ok: false, message: "Vui lòng nhập tên nhóm thẻ." };

  const primary = hex((formData.get("primary_color") as string | null) || "#279CD7");
  const dark = hex((formData.get("dark_color") as string | null) || "#1C4592");
  const accent = hex((formData.get("accent_color") as string | null) || "#FFB020");
  if (!primary || !dark || !accent) {
    return { ok: false, message: "Màu thẻ phải có định dạng #RRGGBB." };
  }

  const keyRaw = (formData.get("key") as string | null)?.trim() || "";
  const key = slugKey(keyRaw || name) + "-the";
  const logo_url = cleanUrl(formData.get("logo_url"));
  const sort_order = Math.max(0, Number(formData.get("sort_order") || 0) || 0);
  const is_active = formData.get("is_active") !== "off";
  const groupIds = parseGroupIds(formData);

  if (id) {
    const { error } = await supabase
      .from("card_themes")
      .update({
        name,
        primary_color: primary,
        dark_color: dark,
        accent_color: accent,
        logo_url,
        sort_order,
        is_active,
      })
      .eq("id", id);
    if (error) return { ok: false, message: "Không cập nhật được nhóm thẻ.", detail: error.message };

    await supabase.from("position_groups").update({ card_theme_id: null }).eq("card_theme_id", id);
    if (groupIds.length) {
      await supabase.from("position_groups").update({ card_theme_id: id }).in("id", groupIds);
    }
  } else {
    let baseKey = key;
    for (let i = 2; i <= 50; i += 1) {
      const { data: exists } = await supabase.from("card_themes").select("id").eq("key", baseKey).maybeSingle();
      if (!exists) break;
      baseKey = `${slugKey(name) || "the"}-${i}-the`;
    }
    const { data, error } = await supabase
      .from("card_themes")
      .insert({
        key: baseKey,
        name,
        primary_color: primary,
        dark_color: dark,
        accent_color: accent,
        logo_url,
        sort_order,
        is_active,
      })
      .select("id")
      .single();
    if (error) return { ok: false, message: "Không tạo được nhóm thẻ.", detail: error.message };
    const themeId = (data as { id: string }).id;
    if (groupIds.length) {
      await supabase.from("position_groups").update({ card_theme_id: themeId }).in("id", groupIds);
    }
  }

  revalidatePath("/admin/the-nhan-vien");
  revalidatePath("/admin/the-nhan-vien/nhom-the");
  revalidatePath("/admin/chuc-vu");
  revalidatePath("/feed/the");
  return { ok: true };
}

export async function deleteCardTheme(
  formData: FormData,
): Promise<CardThemeActionState> {
  const me = await getSessionUser();
  if (!me?.profile || me.profile.role !== "admin") {
    return { ok: false, message: "Chỉ quản trị viên mới có thể xoá nhóm thẻ." };
  }
  if (!isSupabaseConfigured) {
    return { ok: false, message: "Chưa cấu hình Supabase." };
  }
  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Không kết nối được Supabase." };

  const id = (formData.get("id") as string | null)?.trim() || "";
  if (!id) return { ok: false, message: "Thiếu mã nhóm thẻ." };

  await supabase.from("position_groups").update({ card_theme_id: null }).eq("card_theme_id", id);
  const { error } = await supabase.from("card_themes").delete().eq("id", id);
  if (error) return { ok: false, message: "Không xoá được nhóm thẻ.", detail: error.message };

  revalidatePath("/admin/the-nhan-vien");
  revalidatePath("/admin/the-nhan-vien/nhom-the");
  revalidatePath("/admin/chuc-vu");
  revalidatePath("/feed/the");
  return { ok: true };
}
