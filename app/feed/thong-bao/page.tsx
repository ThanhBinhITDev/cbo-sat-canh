import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function NotificationsFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.from("notifications").select("id,title,body,created_at,read").eq("recipient_id",user.id).order("created_at",{ascending:false}).limit(50);
  const items = data ?? [];
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Thông báo" description="Thông báo nội bộ dành cho bạn." />
      {items.length===0 ? <Panel className="p-6 text-center text-sm text-ink/60">Chưa có thông báo.</Panel> : <div className="space-y-2">{items.map((n)=><div key={n.id} className="card p-4"><p className="font-semibold">{n.title||"(Không tiêu đề)"}</p><p className="text-sm text-ink/80">{n.body}</p><p className="mt-1 text-xs text-ink/60">{formatDate(n.created_at)}</p></div>)}</div>}
    </div>
  );
}
