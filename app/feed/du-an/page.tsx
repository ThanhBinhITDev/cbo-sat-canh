import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getProjects } from "@/lib/admin/collab";
import { PageHeader, Panel } from "@/components/admin/ui";
import { FolderOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectsFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const data = await getProjects({ pageSize: 50 });
  const rows = data.ok ? data.rows : [];
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Dự án" description="Danh mục dự án và tham gia." />
      {rows.length===0 ? <Panel className="p-6 text-center text-sm text-ink/60">Chưa có dự án.</Panel> : <div className="space-y-2">{rows.map((p)=><Link key={p.id} href={`/admin/du-an/${p.id}`} className="card flex items-center gap-3 p-4 hover:border-primary"><FolderOpen size={18} className="text-primary"/><div className="min-w-0 flex-1"><p className="font-semibold">{p.name}</p><p className="text-xs text-ink/60">{p.status}</p></div></Link>)}</div>}
    </div>
  );
}
