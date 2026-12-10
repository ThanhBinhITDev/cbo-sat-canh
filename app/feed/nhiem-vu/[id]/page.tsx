import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getTaskDetail, getMembersMap } from "@/lib/admin/collab";
import { canManageCollab } from "@/lib/collab";
import { PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { TaskStatusBadge, PriorityBadge } from "@/components/admin/TaskStatusBadge";
import TaskActions from "@/components/admin/collab/TaskActions";
import { formatDate, formatTime } from "@/lib/format";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TaskDetailFeed({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const { id } = await params;
  const res = await getTaskDetail(id);
  if (!res.ok) return <div className="mx-auto max-w-3xl p-6">{res.message}</div>;
  const { task, category_label, assignees, updates } = res.data;
  const isManager = canManageCollab(user.profile);
  const isAssignee = assignees.some((a)=>a.profile_id===user.id);
  if (!isManager && !isAssignee) return <div className="mx-auto max-w-3xl p-6">Không có quyền xem.</div>;
  const memberMap = await getMembersMap();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/feed/viec-cua-toi" className="mb-4 inline-flex items-center gap-1 text-sm text-ink/70"><ArrowLeft size={16}/> Việc của tôi</Link>
      <PageHeader title={task.title} description={category_label||""} action={<div className="flex gap-2"><TaskStatusBadge status={task.status}/><PriorityBadge priority={task.priority}/></div>} />
      <div className="space-y-4">
        <Panel><PanelHead title="Thông tin"/><div className="p-4 text-sm space-y-2"><div>Hạn: {task.due_date?formatDate(task.due_date):"—"}</div><div>Điểm: {task.points_estimated}</div>{task.description&&<div className="whitespace-pre-line">{task.description}</div>}</div></Panel>
        <Panel><PanelHead title="Hành động"/><div className="p-4"><TaskActions taskId={task.id} status={task.status} isAssignee={isAssignee} isManager={isManager}/></div></Panel>
        <Panel><PanelHead title="Người thực hiện"/><ul className="divide-y divide-line">{assignees.map((a)=><li key={a.id} className="flex items-center justify-between px-4 py-2"><span className="text-sm">{memberMap.get(a.profile_id)?.full_name||a.profile_id}</span><TaskStatusBadge status={a.status}/></li>)}</ul></Panel>
        {updates.length>0 && <Panel><PanelHead title="Trao đổi"/><ol className="divide-y divide-line">{updates.map((u)=><li key={u.id} className="px-4 py-3"><div className="flex items-center gap-2 text-xs text-ink/60"><span className="font-semibold">{u.author_id?memberMap.get(u.author_id)?.full_name:"Hệ thống"}</span><span>{formatDate(u.created_at)} {formatTime(u.created_at)}</span></div>{u.body&&<p className="mt-1 text-sm whitespace-pre-line">{u.body}</p>}</li>)}</ol></Panel>}
      </div>
    </div>
  );
}
