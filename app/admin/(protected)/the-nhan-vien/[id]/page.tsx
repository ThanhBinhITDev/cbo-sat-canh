import { notFound, redirect } from "next/navigation";
import { IdCard } from "lucide-react";
import { BackLink, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import MemberCardForm from "@/components/admin/MemberCardForm";
import { getSessionUser } from "@/lib/auth";
import { getProfileAdmin } from "@/lib/admin/data";
import { getCardOf } from "@/lib/admin/cards";
import { getPositions } from "@/lib/admin/positions";
import { resolveCard } from "@/lib/card/model";
import { normalizeBrand, FALLBACK_LOGO_SQUARE } from "@/lib/brand";
import { getSettings } from "@/lib/settings";

export default async function MemberCardDetailPage({
  params,
}: PageProps<"/admin/the-nhan-vien/[id]">) {
  const me = await getSessionUser();
  if (!me?.profile) redirect("/dang-nhap");
  if (me.profile.role !== "admin") redirect("/admin/the-nhan-vien");

  const { id } = await params;
  const [profileResult, card, positionsRes, brand] = await Promise.all([
    getProfileAdmin(id),
    getCardOf(id),
    getPositions(),
    getSettings().then((s) => normalizeBrand(s.brand)),
  ]);

  const positions = positionsRes.ok ? positionsRes.rows : [];
  const logoUrl = brand.logoSquare || FALLBACK_LOGO_SQUARE;

  const position =
    profileResult.ok && profileResult.value?.position_id
      ? (positions.find((p) => p.id === profileResult.value?.position_id) ?? null)
      : null;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Thẻ nhân viên"
        description="Chỉnh thông tin in trên thẻ của thành viên này."
        action={<BackLink href="/admin/the-nhan-vien">Về danh sách</BackLink>}
      />

      {!profileResult.ok ? (
        <ErrorState message={profileResult.message} detail={profileResult.detail} />
      ) : !profileResult.value ? (
        notFound()
      ) : (
        <Panel>
          <PanelHead
            title={profileResult.value.full_name || profileResult.value.email}
            subtitle={profileResult.value.email}
            action={<IdCard size={18} className="text-primary" />}
          />
          <div className="p-5">
            <MemberCardForm
              profile={profileResult.value}
              card={card}
              view={resolveCard(profileResult.value, card, position)}
              position={position}
              positions={positions}
              logoUrl={logoUrl}
            />
          </div>
        </Panel>
      )}
    </div>
  );
}