"use server";

import { revalidatePath } from "next/cache";
import { requireRole, AuthError } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createClient as createBrowserClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@/lib/env";

export type FeedActionState = { ok: boolean; message?: string };

function fail(m: string): FeedActionState { return { ok: false, message: m }; }
function ok(m: string): FeedActionState { return { ok: true, message: m }; }
function authMsg(e: unknown): FeedActionState {
  if (e instanceof AuthError) return fail(e.code === "forbidden" ? "Bạn không có quyền." : "Phiên đăng nhập hết hạn.");
  const d = e instanceof Error ? e.message : String(e);
  return fail(d.slice(0, 200));
}

function safeName(name: string) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-zA-Z0-9._-]/g,"-").replace(/-+/g,"-").slice(-60) || "img";
}

export async function createPost(_p: FeedActionState | null, formData: FormData): Promise<FeedActionState> {
  try {
    const user = await requireRole(["admin","editor","collaborator"]);
    const supabase = await createClient();
    if (!supabase) return fail("Chưa cấu hình Supabase.");
    const body = String(formData.get("body") ?? "").trim();
    const files = formData.getAll("images") as File[];
    const images: string[] = [];
    for (const f of files) {
      if (!(f instanceof File) || f.size === 0) continue;
      if (!f.type.startsWith("image/")) return fail("Chỉ chấp nhận ảnh.");
      if (f.size > 5 * 1024 * 1024) return fail("Ảnh vượt quá 5MB.");
      const path = `uploads/feed/${user.id}/${Date.now()}-${safeName(f.name)}`;
      const { error: upErr } = await supabase.storage.from("site-assets").upload(path, f, { cacheControl: "3600", upsert: false });
      if (upErr) return fail(`Tải ảnh thất bại: ${upErr.message}`);
      const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
      if (data?.publicUrl) images.push(data.publicUrl);
    }
    if (!body && images.length === 0) return fail("Hãy viết nội dung hoặc thêm ảnh.");
    const { error } = await supabase.from("member_posts").insert({ author_id: user.id, body: body || null, images });
    if (error) return fail("Không đăng bài được.");
    revalidatePath("/feed");
    return ok("Đã đăng bài.");
  } catch (e) { return authMsg(e); }
}

export async function toggleLike(postId: string): Promise<FeedActionState> {
  try {
    const user = await requireRole(["admin","editor","collaborator"]);
    const supabase = await createClient();
    if (!supabase) return fail("Chưa cấu hình Supabase.");
    const { data: ex } = await supabase.from("member_post_likes").select("post_id").eq("post_id", postId).eq("profile_id", user.id).maybeSingle();
    if (ex) {
      const { error } = await supabase.from("member_post_likes").delete().eq("post_id", postId).eq("profile_id", user.id);
      if (error) return fail("Không bỏ thích được.");
    } else {
      const { error } = await supabase.from("member_post_likes").insert({ post_id: postId, profile_id: user.id });
      if (error) return fail("Không thích được.");
    }
    revalidatePath("/feed");
    return ok("ok");
  } catch (e) { return authMsg(e); }
}

export async function addComment(_p: FeedActionState | null, formData: FormData): Promise<FeedActionState> {
  try {
    const user = await requireRole(["admin","editor","collaborator"]);
    const supabase = await createClient();
    if (!supabase) return fail("Chưa cấu hình Supabase.");
    const postId = String(formData.get("post_id") ?? "");
    const body = String(formData.get("body") ?? "").trim();
    if (!postId || !body) return fail("Nhập bình luận.");
    const { error } = await supabase.from("member_post_comments").insert({ post_id: postId, author_id: user.id, body });
    if (error) return fail("Không bình luận được.");
    revalidatePath("/feed");
    return ok("Đã bình luận.");
  } catch (e) { return authMsg(e); }
}

export async function deletePost(postId: string): Promise<FeedActionState> {
  try {
    const user = await requireRole(["admin","editor","collaborator"]);
    const supabase = await createClient();
    if (!supabase) return fail("Chưa cấu hình Supabase.");
    const { error } = await supabase.from("member_posts").update({ deleted_at: new Date().toISOString() }).eq("id", postId).eq("author_id", user.id);
    if (error) return fail("Không xóa được.");
    revalidatePath("/feed");
    return ok("Đã xóa.");
  } catch (e) { return authMsg(e); }
}
