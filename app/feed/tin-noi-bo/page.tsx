import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getInternalPosts } from "@/lib/internal-news";
import { PageHeader, Panel } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function InternalNewsFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const posts = await getInternalPosts();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Tin nội bộ" description="Chỉ thành viên xem được." />
      {posts.length===0 ? <Panel className="p-6 text-center text-sm text-ink/60">Chưa có tin.</Panel> : <div className="space-y-2">{posts.map((p)=><Link key={p.id} href={`/feed/tin-noi-bo/${p.slug}`} className="card flex items-center gap-3 p-4 hover:border-primary"><div className="min-w-0 flex-1"><p className="font-semibold">{p.title}</p><p className="text-xs text-ink/60">{p.author_name} · {formatDate(p.published_at)}</p></div></Link>)}</div>}
    </div>
  );
}
