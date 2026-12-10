import { notFound, redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { BackLink, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import PositionGroupForm from "@/components/admin/positions/PositionGroupForm";
import { getSessionUser } from "@/lib/auth";
import { getPositionGroups } from "@/lib/admin/positions";
import { getCardThemes } from "@/lib/admin/card-themes";

export default async function EditPositionGroupPage({
  params,
}: PageProps<"/admin/chuc-vu/nhom/[id]">) {
  const me = await getSessionUser();
  if (!me?.profile) redirect("/dang-nhap");
  if (me.profile.role !== "admin") redirect("/admin/chuc-vu");

  const { id } = await params;
  const [groupsRes, themesRes] = await Promise.all([getPositionGroups(), getCardThemes(true)]);
  const group = groupsRes.ok ? groupsRes.rows.find((g) => g.id === id) : null;
  const themes = themesRes.ok ? themesRes.rows : [];
  if (!group) notFound();

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Sửa nhóm quyền"
        description="Vai trò hệ thống và bộ quyền áp dụng cho mọi chức vụ trong nhóm."
        action={<BackLink href="/admin/chuc-vu">Về danh mục chức vụ</BackLink>}
      />
      <div className="max-w-xl">
        <Panel>
          <PanelHead
            title={group.name}
            subtitle={group.key}
            action={<ShieldCheck size={18} className="text-primary" />}
          />
          <PositionGroupForm group={group} themes={themes} />
        </Panel>
      </div>
    </div>
  );
}