import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { NOT_CONFIGURED, type AdminResult } from "@/lib/admin/data";
import type { Post, PostCategory } from "@/lib/types";

function failWith(message: string, hint?: string) {
  return { ok: false as const, message, detail: hint };
}

export type InternalPostRow = Pick<
  Post,
  | "id"
  | "slug"
  | "title"
  | "excerpt"
  | "cover_url"
  | "category"
  | "published_at"
  | "author_id"
  | "is_featured"
> & { author_name?: string | null };

/**
 * Tin nội bộ đã xuất bản. RLS đã chặn người ngoài; lọc thêm
 * visibility ở đây để không lẫn tin công khai.
 */
export async function getInternalPosts(options?: {
  category?: string;
  q?: string;
  limit?: number;
}): Promise<InternalPostRow[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from("posts")
    .select("id, slug, title, excerpt, cover_url, category, published_at, author_id, is_featured")
    .eq("status", "published")
    .eq("visibility", "internal");

  if (options?.category) query = query.eq("category", options.category);

  const term = (options?.q ?? "").replace(/[%_,()*\\]/g, " ").trim().slice(0, 100);
  if (term) query = query.or(`title.ilike.*${term}*,excerpt.ilike.*${term}*`);

  const { data, error } = await query
    .order("published_at", { ascending: false })
    .limit(options?.limit ?? 50);

  if (error || !data) return [];

  const rows = data as unknown as (InternalPostRow & { author_id: string | null })[];
  const authorIds = [
    ...new Set(rows.map((r) => r.author_id).filter((v): v is string => Boolean(v))),
  ];
  const authors = new Map<string, string>();
  if (authorIds.length) {
    const { data: profs } = await supabase
      .from("public_authors")
      .select("id, full_name")
      .in("id", authorIds);
    for (const p of (profs ?? []) as { id: string; full_name: string }[]) {
      authors.set(p.id, p.full_name);
    }
  }

  return rows.map((row) => ({
    ...row,
    author_name: row.author_id ? (authors.get(row.author_id) ?? null) : null,
  }));
}

/** Một bài nội bộ theo slug (chỉ nhân sự). */
export async function getInternalPostBySlug(slug: string): Promise<Post | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .eq("visibility", "internal")
    .maybeSingle();

  if (!data) return null;
  const row = data as Post;

  let author: Pick<Post, "author">["author"] = null;
  if (row.author_id) {
    const { data: prof } = await supabase
      .from("public_authors")
      .select("full_name, avatar_url")
      .eq("id", row.author_id)
      .maybeSingle();
    author = (prof as { full_name: string; avatar_url: string | null } | null) ?? null;
  }

  return { ...row, author };
}

/** Đếm tin nội bộ đã xuất bản. */
export async function countInternalPosts(): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const supabase = await createClient();
  if (!supabase) return 0;

  const { count } = await supabase
    .from("posts")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .eq("visibility", "internal");

  return count ?? 0;
}

/** Danh sách cho trang quản trị: tin nội bộ (mọi trạng thái). */
export async function getInternalPostsAdmin(): Promise<AdminResult<Post>> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("posts")
    .select("*, profiles(full_name)")
    .eq("visibility", "internal")
    .order("updated_at", { ascending: false });

  if (error) return failWith("Không đọc được tin nội bộ.", error.message);

  const rows = (
    (data ?? []) as (Post & { profiles: { full_name: string } | null })[]
  ).map((row) => ({ ...row, author_name: row.profiles?.full_name ?? null }));

  return { ok: true, rows };
}

export const INTERNAL_CATEGORY_LABELS: Record<PostCategory, string> = {
  "tin-tuc": "Thông báo",
  "hoat-dong": "Sinh hoạt nội bộ",
};
