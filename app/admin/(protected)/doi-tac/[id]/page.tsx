import { notFound } from "next/navigation";
import { PageHeader, Panel, PanelHead, BackLink } from "@/components/admin/ui";
import { getPartnerGroupsAdmin, getPartnersAdmin } from "@/lib/admin/data";
import { DEFAULT_PARTNER_GROUPS } from "@/lib/content";
import PartnerForm from "@/components/admin/partners/PartnerForm";

export default async function EditPartnerPage({
  params,
  searchParams,
}: PageProps<"/admin/doi-tac/[id]">) {
  const { id } = await params;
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
  const partner = result.ok ? result.rows.find((r) => r.id === id) : undefined;
  if (!partner) notFound();

  const nhom = typeof sp.nhom === "string" && sp.nhom ? sp.nhom : partner.group;
  const nextSortOrder =
    (result.ok
      ? result.rows
          .filter((r) => r.group === partner.group && r.id !== partner.id)
          .reduce((max, r) => Math.max(max, r.sort_order), 0)
      : 0) + 1;

  return (
    <>
      <PageHeader
        title="Sửa đối tác"
        description={partner.name}
        action={<BackLink href={`/admin/doi-tac?nhom=${nhom}`}>Danh sách đối tác</BackLink>}
      />
      <div className="max-w-2xl">
        <Panel>
          <PanelHead title="Thông tin đối tác" subtitle="Logo nên là ảnh vuông nền trong suốt (PNG)" />
          <PartnerForm
            partner={partner}
            groups={groups}
            defaultGroup={partner.group}
            defaultSortOrder={nextSortOrder}
            cancelHref={`/admin/doi-tac?nhom=${nhom}`}
          />
        </Panel>
      </div>
    </>
  );
}
