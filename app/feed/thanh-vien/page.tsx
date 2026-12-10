import Link from "next/link";
import { getMemberDirectory } from "@/lib/feed/data";
import { PageHeader, Panel, EmptyState } from "@/components/admin/ui";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MemberDirPage() {
  const res = await getMemberDirectory();
  const rows = res.ok ? res.rows : [];
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Danh bạ thành viên" description="Xem trang cá nhân, liên hệ và thành tích của các thành viên." />
      {rows.length === 0 ? <Panel><EmptyState title="Chưa có thành viên" description="Danh sách sẽ hiển thị khi có thành viên hoạt động." /></Panel> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map((m)=>{
            const initial=(m.full_name||m.email).slice(0,1).toUpperCase();
            return (
              <Link key={m.id} href={`/feed/thanh-vien/${m.id}`} className="card flex items-center gap-3 p-4 hover:border-primary">
                <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-lg font-black text-primary">
                  {m.avatar_url ? <img src={m.avatar_url} alt="" className="h-full w-full object-cover" /> : initial}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{m.full_name||m.email}</p>
                  <p className="truncate text-xs text-ink/60">{m.position_name||"—"}</p>
                </div>
                <Users size={16} className="text-ink/40"/>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
