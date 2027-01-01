import Link from "next/link";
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
import { CARD_PUBLIC_CLOSED } from "@/lib/card/config";

export const dynamic = "force-dynamic";

export default async function MemberCardFeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");

  // Sếp chốt 01/01/2027: ngừng tạo thẻ — trang thành viên cũng đóng.
  if (CARD_PUBLIC_CLOSED) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Thẻ nhân viên"
          description="Tính năng tạo thẻ đã ngừng hoạt động."
        />
        <div className="card p-6 text-sm leading-relaxed text-ink/70">
          <p className="text-base font-bold text-ink">
            Tính năng tạo thẻ nhân viên đã ngừng hoạt động
          </p>
          <p className="mt-2">
            Ban quản trị đã tắt công cụ tạo và xuất thẻ trên website. Thẻ đã tạo trước đó vẫn
            được lưu và do ban quản trị quản lý.
          </p>
          <Link href="/feed" className="btn btn-ghost mt-4 !py-2.5 text-sm">
            Về bảng tin
          </Link>
        </div>
      </div>
    );
  }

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
