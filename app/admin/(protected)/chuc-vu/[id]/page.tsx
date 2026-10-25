import { notFound, redirect } from "next/navigation";
import { IdCard } from "lucide-react";
import { BackLink, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import PositionForm from "@/components/admin/positions/PositionForm";
import { getSessionUser } from "@/lib/auth";
import { getPosition, getPositionGroups } from "@/lib/admin/positions";

export default async function EditPositionPage({
  params,
}: PageProps<"/admin/chuc-vu/[id]">) {
  const me = await getSessionUser();
  if (!me?.profile) redirect("/dang-nhap");
  if (me.profile.role !== "admin") redirect("/admin/chuc-vu");

  const { id } = await params;
  const [position, groupsRes] = await Promise.all([getPosition(id), getPositionGroups()]);
  if (!position) notFound();

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Sửa chức vụ"
        description="Tên, nhóm quyền và kiểu thẻ của chức vụ này."
        action={<BackLink href="/admin/chuc-vu">Về danh mục chức vụ</BackLink>}
      />
      <div className="max-w-xl">
        <Panel>
          <PanelHead
            title={position.name}
            subtitle={position.key}
            action={<IdCard size={18} className="text-primary" />}
          />
          <PositionForm groups={groupsRes.ok ? groupsRes.rows : []} position={position} />
        </Panel>
      </div>
    </div>
  );
}