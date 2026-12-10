import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DocsFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.from("storage.objects").select("id,name,created_at,size").eq("bucket_id","internal-docs").order("created_at",{ascending:false}).limit(100);
  const items = data ?? [];
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Tài liệu nội bộ" description="Tài liệu chia sẻ cho thành viên." />
      {items.length===0 ? <Panel className="p-6 text-center text-sm text-ink/60">Chưa có tài liệu.</Panel> : <div className="space-y-2">{items.map((f)=><Link key={f.id} href={`/admin/tai-lieu/${f.id}`} className="card flex items-center gap-3 p-4 hover:border-primary"><FileText size={18} className="text-primary"/><div className="min-w-0 flex-1"><p className="font-semibold truncate">{f.name}</p><p className="text-xs text-ink/60">{formatDate(f.created_at)}</p></div></Link>)}</div>}
    </div>
  );
}
