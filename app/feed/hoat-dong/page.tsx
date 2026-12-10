import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getEvents } from "@/lib/admin/collab";
import { PageHeader, Panel } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EventsFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const data = await getEvents({ pageSize: 50 });
  const rows = data.ok ? data.rows : [];
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Hoạt động" description="Sự kiện, tập huấn, tiếp cận cộng đồng." />
      {rows.length===0 ? <Panel className="p-6 text-center text-sm text-ink/60">Chưa có hoạt động.</Panel> : <div className="space-y-2">{rows.map((e)=><Link key={e.id} href={`/admin/hoat-dong/${e.id}`} className="card flex items-center gap-3 p-4 hover:border-primary"><Calendar size={18} className="text-primary"/><div className="min-w-0 flex-1"><p className="font-semibold">{e.name}</p><p className="text-xs text-ink/60">{e.start_at?formatDate(e.start_at):""}</p></div></Link>)}</div>}
    </div>
  );
}
