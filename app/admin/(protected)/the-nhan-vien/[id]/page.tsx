import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/admin/ui";
import MemberCardForm from "@/components/admin/MemberCardForm";
import { getSessionUser } from "@/lib/auth";
import { getCardOf } from "@/lib/admin/cards";
import { getProfileAdmin } from "@/lib/admin/data";
import { getPositions } from "@/lib/admin/positions";
import { getCardThemes } from "@/lib/admin/card-themes";
import { resolveCard, resolveCardTheme } from "@/lib/card/model";
import { normalizeBrand, FALLBACK_LOGO_SQUARE } from "@/lib/brand";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function MemberCardDetailPage({
  params,
}: PageProps<"/admin/the-nhan-vien/[id]">) {
  const me = await getSessionUser();
  if (!me?.profile) redirect("/dang-nhap");
  if (me.profile.role !== "admin") redirect("/admin/the-nhan-vien");

  const { id } = await params;

  const [profileRes, card, positionsRes, themesRes, brand] = await Promise.all([
    getProfileAdmin(id),
    getCardOf(id),
    getPositions(),
    getCardThemes(true),
    getSettings().then((s) => normalizeBrand(s.brand)),
  ]);

  const profile = profileRes.ok ? profileRes.value : null;
  if (!profile) notFound();

  const logoUrl = brand.logoSquare || FALLBACK_LOGO_SQUARE;
  const positions = positionsRes.ok ? positionsRes.rows : [];
  const positionById = new Map(positions.map((p) => [p.id, p]));
  const myPosition = profile.position_id
    ? positionById.get(profile.position_id) ?? null
    : null;
  const themeMap = themesRes.ok ? new Map(themesRes.rows.map((t) => [t.id, t])) : new Map();
  const theme = resolveCardTheme(myPosition, themeMap);
  const view = resolveCard(profile, card, myPosition, theme);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={`Thẻ nhân viên — ${profile.full_name || profile.email}`}
        description="Tùy chỉnh màu, trang trí nền, kích thước và thông tin in trên thẻ."
      />
      <MemberCardForm
        profile={profile}
        card={card}
        view={view}
        position={myPosition}
        positions={positions}
        logoUrl={logoUrl}
        canEditLogo
      />
    </div>
  );
}