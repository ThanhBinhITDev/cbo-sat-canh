import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getMyCard } from "@/lib/admin/cards";
import { getPositions } from "@/lib/admin/positions";
import { getCardThemes } from "@/lib/admin/card-themes";
import { resolveCard, resolveCardTheme } from "@/lib/card/model";
import { normalizeBrand, FALLBACK_LOGO_SQUARE } from "@/lib/brand";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import MemberCardForm from "@/components/admin/MemberCardForm";
import { IdCard } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MemberCardFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");

  const [myCard, brand, positionsRes, themesRes] = await Promise.all([
    getMyCard(user.id),
    getSettings().then((s) => normalizeBrand(s.brand)),
    getPositions(),
    getCardThemes(true),
  ]);

  const logoUrl = brand.logoSquare || FALLBACK_LOGO_SQUARE;
  const positions = positionsRes.ok ? positionsRes.rows : [];
  const positionById = new Map(positions.map((p) => [p.id, p]));
  const myPosition = user.profile.position_id
    ? positionById.get(user.profile.position_id) ?? null
    : null;
  const themeMap = themesRes.ok ? new Map(themesRes.rows.map((t) => [t.id, t])) : new Map();
  const theme = resolveCardTheme(myPosition, themeMap);
  const view = resolveCard(user.profile, myCard, myPosition, theme);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Thẻ nhân viên"
        description="Tạo, chỉnh sửa và xuất thẻ PNG/PDF để dùng trong tổ chức."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
            <IdCard size={15} /> Tạo thẻ
          </span>
        }
      />
      <MemberCardForm
        profile={user.profile}
        card={myCard}
        view={view}
        position={myPosition}
        positions={positions}
        logoUrl={logoUrl}
      />
    </div>
  );
}
