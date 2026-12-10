import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getLeaderboard } from "@/lib/admin/collab";
import { PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { PersonAvatar } from "@/components/admin/collab/AchievementBits";
import { Star, Medal as MedalIcon, Trophy } from "lucide-react";
import { ROLE_LABELS } from "@/lib/types";

const RANK_STYLE=["bg-amber-100 text-amber-600","bg-slate-100 text-slate-500","bg-orange-100 text-orange-600"];

export const dynamic = "force-dynamic";

export default async function LeaderboardFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const board = await getLeaderboard();
  const rows = board.ok ? board.rows : [];
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Bảng xếp hạng" description="Tổng điểm đóng góp và huy chương của thành viên." />
      {rows.length===0 ? <Panel className="p-6 text-center text-sm text-ink/60">Chưa có dữ liệu.</Panel> : (
        <Panel>
          <PanelHead title="Xếp hạng" subtitle={`${rows.length} thành viên`} action={<Trophy size={18} className="text-primary"/>}/>
          <ol className="divide-y divide-line">
            {rows.map((r,i)=>{
              const mine = r.id===user.id;
              return <li key={r.id} className={`flex items-center gap-3 px-5 py-3 ${mine?"bg-primary/5":""}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-black ${i<3?RANK_STYLE[i]:"bg-muted text-ink/60"}`}>{i+1}</span>
                <PersonAvatar name={r.full_name} url={r.avatar_url}/>
                <div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.full_name||"Thành viên"}{mine&&<span className="ml-2 text-xs text-primary">(bạn)</span>}</p><p className="text-xs text-ink/60">{ROLE_LABELS[r.role as keyof typeof ROLE_LABELS]}</p></div>
                <div className="flex items-center gap-3 text-sm"><span className="flex items-center gap-1 font-bold text-primary-dark"><Star size={14}/>{r.total_points}</span><span className="flex items-center gap-1 font-bold text-ink/70"><MedalIcon size={14}/>{r.total_medals}</span></div>
              </li>;
            })}
          </ol>
        </Panel>
      )}
    </div>
  );
}
