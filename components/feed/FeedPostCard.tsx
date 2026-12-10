"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, MoreHorizontal, Trash2 } from "lucide-react";
import { toggleLike, deletePost } from "@/lib/feed/actions";
import { formatDate } from "@/lib/format";
import type { FeedPost } from "@/lib/feed/types";
import FeedComments from "./FeedComments";

export default function FeedPostCard({ post, meId }: { post: FeedPost; meId?: string | null }) {
  const router = useRouter();
  const [liked, setLiked] = useState(post.liked_by_me);
  const [count, setCount] = useState(post.like_count);
  const [open, setOpen] = useState(false);
  const initial = (post.author?.full_name || "").slice(0, 1).toUpperCase();

  async function like() {
    const was = liked;
    setLiked(!was);
    setCount((c) => (was ? c - 1 : c + 1));
    await toggleLike(post.id);
  }
  async function del() {
    if (!confirm("Xóa bài viết này?")) return;
    const res = await deletePost(post.id);
    if (res.ok) router.refresh();
  }

  return (
    <article className="rounded-lg bg-white shadow-sm">
      <div className="flex items-center gap-2 p-3">
        <span className="grid h-10 w-10 overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
          {post.author?.avatar_url ? <img src={post.author.avatar_url} alt="" className="h-full w-full object-cover" /> : initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{post.author?.full_name || "Thành viên"}</p>
          <p className="text-xs text-[#65676b]">{formatDate(post.created_at)}</p>
        </div>
        {meId === post.author_id && (
          <button onClick={del} className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f2f2f2]">
            <Trash2 size={16} />
          </button>
        )}
        <button className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f2f2f2]">
          <MoreHorizontal size={16} />
        </button>
      </div>
      {post.body && <div className="px-3 pb-2 text-sm leading-relaxed whitespace-pre-line">{post.body}</div>}
      {post.images.length > 0 && (
        <div className={`${post.images.length === 1 ? "" : "grid grid-cols-2 gap-0.5"}`}>
          {post.images.map((src, i) => (
            <img key={i} src={src} alt="" className="max-h-[500px] w-full object-cover" />
          ))}
        </div>
      )}
      <div className="flex items-center justify-between px-3 py-1.5 text-sm text-[#65676b]">
        <div className="flex items-center gap-1">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-primary text-white">
            <Heart size={12} fill="currentColor" />
          </span>
          <span>{count}</span>
        </div>
        {post.comment_count > 0 && (
          <button onClick={() => setOpen(true)} className="hover:underline">
            {post.comment_count} bình luận
          </button>
        )}
      </div>
      <div className="mx-3 flex border-t border-[#ced0d4]">
        <button onClick={like} className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-1.5 text-sm font-semibold hover:bg-[#f2f2f2] ${liked ? "text-primary" : "text-[#65676b]"}`}>
          <Heart size={18} fill={liked ? "currentColor" : "none"} /> Thích
        </button>
        <button onClick={() => setOpen((o) => !o)} className="flex flex-1 items-center justify-center gap-2 rounded-lg py-1.5 text-sm font-semibold text-[#65676b] hover:bg-[#f2f2f2]">
          <MessageCircle size={18} /> Bình luận
        </button>
      </div>
      {open && <FeedComments postId={post.id} />}
    </article>
  );
}
