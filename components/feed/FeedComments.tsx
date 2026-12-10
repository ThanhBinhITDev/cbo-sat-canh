"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { addComment } from "@/lib/feed/actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";
import { formatDate } from "@/lib/format";
import type { FeedComment, MemberDirItem } from "@/lib/feed/types";
import { createClient } from "@/lib/supabase/client";

type CommentRow = {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
};

async function fetchComments(postId: string): Promise<FeedComment[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const [{ data }, { data: dir }] = await Promise.all([
    supabase
      .from("member_post_comments")
      .select("id,post_id,author_id,body,created_at")
      .eq("post_id", postId)
      .is("deleted_at", null)
      .order("created_at", { ascending: true })
      .limit(100),
    supabase.rpc("member_directory"),
  ]);
  if (!data) return [];

  const authors = new Map<
    string,
    Pick<MemberDirItem, "full_name" | "avatar_url">
  >();
  for (const m of (dir ?? []) as MemberDirItem[]) {
    authors.set(m.id, { full_name: m.full_name, avatar_url: m.avatar_url });
  }
  return ((data ?? []) as CommentRow[]).map((c) => ({
    id: c.id,
    post_id: c.post_id,
    author_id: c.author_id,
    body: c.body,
    created_at: c.created_at,
    author: authors.get(c.author_id) ?? null,
  }));
}

export default function FeedComments({ postId }: { postId: string }) {
  const router = useRouter();
  const [items, setItems] = useState<FeedComment[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    void fetchComments(postId).then((rows) => {
      if (!cancelled) setItems(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [postId, reloadKey]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await submitWithToast(fd, addComment, { loading: "Đang gửi..." });
      if (res.ok) {
        form.reset();
        setReloadKey((k) => k + 1);
        router.refresh();
      }
    });
  }

  return (
    <div className="px-3 pb-3">
      <div className="space-y-2 pt-1">
        {items.map((c) => {
          const initial = (c.author?.full_name || "").slice(0, 1).toUpperCase();
          return (
            <div key={c.id} className="flex items-start gap-2">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-xs font-bold text-primary">
                {c.author?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.author.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  initial
                )}
              </span>
              <div className="min-w-0">
                <div className="rounded-2xl bg-[#f0f2f5] px-3 py-1.5">
                  <p className="text-xs font-semibold text-[#050505]">
                    {c.author?.full_name || "Thành viên"}
                  </p>
                  <p className="break-words text-sm text-[#050505]">{c.body}</p>
                </div>
                <p className="ml-2 mt-0.5 text-[11px] text-[#65676b]">{formatDate(c.created_at)}</p>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={onSubmit} className="mt-2 flex items-center gap-2">
        <input type="hidden" name="post_id" value={postId} />
        <input
          name="body"
          placeholder="Viết bình luận..."
          className="min-w-0 flex-1 rounded-full bg-[#f0f2f5] px-3 py-1.5 text-sm text-[#050505] outline-none placeholder:text-[#65676b]"
        />
        <button
          type="submit"
          disabled={pending}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-primary hover:bg-[#f2f2f2] disabled:opacity-50"
          aria-label="Gửi bình luận"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
