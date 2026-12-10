import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { FeedPost, FeedComment, MemberDirItem, MemberProfile } from "./types";
import type { ProfileMedalWithMedal } from "@/lib/types";

type PostRow = {
  id: string;
  author_id: string;
  body: string;
  images: string[] | null;
  created_at: string;
};

type LikeRow = { post_id: string; profile_id: string };
type CommentRow = {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
};

type Result<T> = { ok: true; rows: T[] } | { ok: false; message: string };
type Item<T> = { ok: true; item: T | null } | { ok: false; message: string };

function fail(m: string): { ok: false; message: string } {
  return { ok: false, message: m };
}

type Author = { full_name: string | null; avatar_url: string | null; role: string };

async function getAuthorMap(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
): Promise<Map<string, Author>> {
  const { data } = await supabase.rpc("member_directory");
  const map = new Map<string, Author>();
  for (const m of (data ?? []) as MemberDirItem[]) {
    map.set(m.id, { full_name: m.full_name, avatar_url: m.avatar_url, role: m.role });
  }
  return map;
}

export async function getFeed(page = 1, pageSize = 20): Promise<Result<FeedPost>> {
  if (!isSupabaseConfigured) return fail("Chưa cấu hình Supabase.");
  const supabase = await createClient();
  if (!supabase) return fail("Không kết nối được.");
  const userRes = await supabase.auth.getUser();
  const uid = userRes.data.user?.id;

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error } = await supabase
    .from("member_posts")
    .select("id,author_id,body,images,created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(from, to);
  if (error) return fail("Không đọc được bảng tin.");
  const posts = (data ?? []) as PostRow[];
  const postIds = posts.map((p) => p.id);
  const likeSet = new Set<string>();
  const likeCounts = new Map<string, number>();
  const commentCounts = new Map<string, number>();
  if (postIds.length) {
    const [likes, cmts] = await Promise.all([
      supabase.from("member_post_likes").select("post_id,profile_id").in("post_id", postIds),
      supabase.from("member_post_comments").select("post_id").in("post_id", postIds).is("deleted_at", null),
    ]);
    for (const l of (likes.data ?? []) as LikeRow[]) {
      likeCounts.set(l.post_id, (likeCounts.get(l.post_id) ?? 0) + 1);
      if (uid && l.profile_id === uid) likeSet.add(l.post_id);
    }
    for (const c of (cmts.data ?? []) as Pick<CommentRow, "post_id">[])
      commentCounts.set(c.post_id, (commentCounts.get(c.post_id) ?? 0) + 1);
  }
  const authors = await getAuthorMap(supabase);
  const rows: FeedPost[] = posts.map((p) => ({
    id: p.id,
    author_id: p.author_id,
    body: p.body,
    images: Array.isArray(p.images) ? p.images : [],
    created_at: p.created_at,
    author: authors.get(p.author_id) ?? null,
    like_count: likeCounts.get(p.id) ?? 0,
    comment_count: commentCounts.get(p.id) ?? 0,
    liked_by_me: likeSet.has(p.id),
  }));
  return { ok: true, rows };
}

export async function getPostComments(postId: string): Promise<Result<FeedComment>> {
  if (!isSupabaseConfigured) return fail("Chưa cấu hình Supabase.");
  const supabase = await createClient();
  if (!supabase) return fail("Không kết nối được.");
  const { data, error } = await supabase
    .from("member_post_comments")
    .select("id,post_id,author_id,body,created_at")
    .eq("post_id", postId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true });
  if (error) return fail("Không đọc được bình luận.");
  const authors = await getAuthorMap(supabase);
  const rows: FeedComment[] = ((data ?? []) as CommentRow[]).map((c) => ({
    id: c.id,
    post_id: c.post_id,
    author_id: c.author_id,
    body: c.body,
    created_at: c.created_at,
    author: authors.get(c.author_id) ?? null,
  }));
  return { ok: true, rows };
}

export async function getMemberDirectory(): Promise<Result<MemberDirItem>> {
  if (!isSupabaseConfigured) return fail("Chưa cấu hình Supabase.");
  const supabase = await createClient();
  if (!supabase) return fail("Không kết nối được.");
  const { data, error } = await supabase.rpc("member_directory");
  if (error) return fail("Không đọc được danh bạ.");
  return { ok: true, rows: (data ?? []) as MemberDirItem[] };
}

export async function getMemberProfile(id: string): Promise<Item<MemberProfile>> {
  if (!isSupabaseConfigured) return fail("Chưa cấu hình Supabase.");
  const supabase = await createClient();
  if (!supabase) return fail("Không kết nối được.");
  const { data, error } = await supabase.rpc("member_profile", { p_id: id });
  if (error) return fail("Không đọc được trang cá nhân.");
  const item = (data ?? [])[0] as MemberProfile | undefined;
  return { ok: true, item: item ?? null };
}

export async function getMemberPosts(authorId: string): Promise<Result<FeedPost>> {
  if (!isSupabaseConfigured) return fail("Chưa cấu hình Supabase.");
  const supabase = await createClient();
  if (!supabase) return fail("Không kết nối được.");
  const userRes = await supabase.auth.getUser();
  const uid = userRes.data.user?.id;
  const { data, error } = await supabase
    .from("member_posts")
    .select("id,author_id,body,images,created_at")
    .eq("author_id", authorId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) return fail("Không đọc được bài đăng.");
  const posts = (data ?? []) as PostRow[];
  const postIds = posts.map((p) => p.id);
  const likeSet = new Set<string>();
  const likeCounts = new Map<string, number>();
  const commentCounts = new Map<string, number>();
  if (postIds.length) {
    const [likes, cmts] = await Promise.all([
      supabase.from("member_post_likes").select("post_id,profile_id").in("post_id", postIds),
      supabase.from("member_post_comments").select("post_id").in("post_id", postIds).is("deleted_at", null),
    ]);
    for (const l of (likes.data ?? []) as LikeRow[]) {
      likeCounts.set(l.post_id, (likeCounts.get(l.post_id) ?? 0) + 1);
      if (uid && l.profile_id === uid) likeSet.add(l.post_id);
    }
    for (const c of (cmts.data ?? []) as Pick<CommentRow, "post_id">[])
      commentCounts.set(c.post_id, (commentCounts.get(c.post_id) ?? 0) + 1);
  }
  const authors = await getAuthorMap(supabase);
  const rows: FeedPost[] = posts.map((p) => ({
    id: p.id,
    author_id: p.author_id,
    body: p.body,
    images: Array.isArray(p.images) ? p.images : [],
    created_at: p.created_at,
    author: authors.get(p.author_id) ?? null,
    like_count: likeCounts.get(p.id) ?? 0,
    comment_count: commentCounts.get(p.id) ?? 0,
    liked_by_me: likeSet.has(p.id),
  }));
  return { ok: true, rows };
}

export async function getMyMedals(profileId: string): Promise<{
  ok: true;
  rows: ProfileMedalWithMedal[];
}> {
  if (!isSupabaseConfigured) return { ok: true, rows: [] };
  const supabase = await createClient();
  if (!supabase) return { ok: true, rows: [] };
  const { data } = await supabase
    .from("profile_medals")
    .select("id, profile_id, medal_id, note, awarded_at, medals(name,description,tier)")
    .eq("profile_id", profileId)
    .order("awarded_at", { ascending: false });
  return { ok: true, rows: (data ?? []) as unknown as ProfileMedalWithMedal[] };
}
