import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getAwardedMedals } from "@/lib/admin/collab";
import { getMyMedals } from "@/lib/feed/data";
import { PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { MedalChip, PersonAvatar } from "@/components/admin/collab/AchievementBits";
import { Award } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MedalsFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const myMedals = await getMyMedals(user.id);
  const all = await getAwardedMedals();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Huy chương" description="Bộ sưu tập huy chương và lịch sử trao tặng." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <PanelHead title="Huy chương của tôi" subtitle={`${myMedals.rows.length} huy chương`} action={<Award size={18} className="text-primary"/>}/>
          {myMedals.rows.length===0 ? <p className="p-5 text-sm text-ink/60">Bạn chưa có huy chương.</p> : <ul className="divide-y divide-line">{myMedals.rows.map((pm)=><li key={pm.id} className="flex items-center gap-3 px-5 py-3"><MedalChip tier={pm.medals?.tier||"bronze"} name={pm.medals?.name||""}/><span className="text-xs text-ink/60">{pm.medals?.description}</span></li>)}</ul>}
        </Panel>
        <Panel>
          <PanelHead title="Huy chương đã trao" subtitle={`${all.ok?all.rows.length:0} lượt`} />
          {!all.ok ? <p className="p-5 text-sm text-ink/60">{all.message}</p> : all.rows.length===0 ? <p className="p-5 text-sm text-ink/60">Chưa có trao tặng.</p> : <ul className="divide-y divide-line">{all.rows.slice(0,50).map((pm)=><li key={pm.id} className="flex items-center gap-3 px-5 py-3"><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{pm.medals?.name}</p><p className="text-xs text-ink/60">{pm.medals?.tier}</p></div></li>)}</ul>}
        </Panel>
      </div>
    </div>
  );
}
