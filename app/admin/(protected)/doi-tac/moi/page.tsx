import { PageHeader, Panel, PanelHead, BackLink } from "@/components/admin/ui";
import { getPartnerGroupsAdmin, getPartnersAdmin } from "@/lib/admin/data";
import { DEFAULT_PARTNER_GROUPS } from "@/lib/content";
import PartnerForm from "@/components/admin/partners/PartnerForm";

export default async function NewPartnerPage({
  searchParams,
}: PageProps<"/admin/doi-tac/moi">) {
  const sp = await searchParams;
  const [result, groupResult] = await Promise.all([
    getPartnersAdmin(),
    getPartnerGroupsAdmin(),
  ]);
  const groups =
    groupResult.ok && groupResult.rows.length
      ? groupResult.rows
      : groupResult.ok
        ? []
        : DEFAULT_PARTNER_GROUPS;

  const nhom = typeof sp.nhom === "string" ? sp.nhom : "";
  const group = groups.some((g) => g.key === nhom) ? nhom : (groups[0]?.key ?? "");
  const nextSortOrder =
    (result.ok
      ? result.rows
          .filter((r) => r.group === group)
          .reduce((max, r) => Math.max(max, r.sort_order), 0)
      : 0) + 1;

  return (
    <>
      <PageHeader
        title="Thêm đối tác"
        description="Thêm đối tác mới vào nhóm đã chọn."
        action={<BackLink href={`/admin/doi-tac?nhom=${group}`}>Danh sách đối tác</BackLink>}
      />
      <div className="max-w-2xl">
        <Panel>
          <PanelHead title="Thông tin đối tác" subtitle="Logo nên là ảnh vuông nền trong suốt (PNG)" />
          <PartnerForm
            groups={groups}
            defaultGroup={group}
            defaultSortOrder={nextSortOrder}
            cancelHref={`/admin/doi-tac?nhom=${group}`}
          />
        </Panel>
      </div>
    </>
  );
}
