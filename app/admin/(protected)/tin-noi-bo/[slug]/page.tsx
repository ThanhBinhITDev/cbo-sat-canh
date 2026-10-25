import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { getSessionUser } from "@/lib/auth";
import { getInternalPostBySlug } from "@/lib/internal-news";
import { CATEGORY_LABELS } from "@/lib/types";
import { formatTime } from "@/lib/format";

export default async function InternalPostPage({
  params,
}: PageProps<"/admin/tin-noi-bo/[slug]">) {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");

  const { slug } = await params;
  const post = await getInternalPostBySlug(decodeURIComponent(slug));
  if (!post) notFound();

  return (
    <div className="grid gap-5">
      <PageHeader
        title={post.title}
        description={`${CATEGORY_LABELS[post.category]} · ${formatTime(post.published_at)}`}
        action={
          <Link
            href="/admin/tin-noi-bo"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60 transition hover:text-primary"
          >
            <ArrowLeft size={16} /> Về danh sách
          </Link>
        }
      />

      {post.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.cover_url}
          alt=""
          className="w-full rounded-card border border-line object-cover"
        />
      )}

      <article className="card p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="badge badge-blue">{CATEGORY_LABELS[post.category]}</span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2 py-1 text-[11px] font-bold text-ink/60">
            <Lock size={12} /> Tin nội bộ
          </span>
          {post.author?.full_name && (
            <span className="text-xs text-ink/50">Đăng bởi {post.author.full_name}</span>
          )}
        </div>

        {post.excerpt && (
          <p className="mb-4 border-l-4 border-primary/40 pl-4 text-sm font-medium italic text-ink/70">
            {post.excerpt}
          </p>
        )}

        <div
          className="post-view"
          dangerouslySetInnerHTML={{ __html: post.content_html ?? "" }}
        />
      </article>

      {user.profile.role === "admin" || user.profile.role === "editor" ? (
        <div>
          <Link
            href={`/admin/bai-viet/${post.id}`}
            className="btn btn-ghost !py-2.5 text-sm"
          >
            Sửa bài này
          </Link>
        </div>
      ) : null}
    </div>
  );
}
