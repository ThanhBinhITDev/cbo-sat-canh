import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getInternalPostBySlug } from "@/lib/internal-news";
import { ArrowLeft } from "lucide-react";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function InternalNewsDetailFeed({ params }: { params: Promise<{ slug: string }> }) {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const { slug } = await params;
  const post = await getInternalPostBySlug(slug);
  if (!post) return <div className="mx-auto max-w-3xl p-6">Không tìm thấy.</div>;
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/feed/tin-noi-bo" className="mb-4 inline-flex items-center gap-1 text-sm text-ink/70"><ArrowLeft size={16}/> Tin nội bộ</Link>
      <article className="card p-6">
        <h1 className="text-2xl font-extrabold">{post.title}</h1>
        <p className="mt-1 text-sm text-ink/60">{formatDate(post.published_at)}</p>
        <div className="prose prose-sm mt-4 max-w-none" dangerouslySetInnerHTML={{ __html: post.content_html || post.content_md || "" }} />
      </article>
    </div>
  );
}
