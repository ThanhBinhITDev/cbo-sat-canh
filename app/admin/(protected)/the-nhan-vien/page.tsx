import Link from "next/link";
import { redirect } from "next/navigation";
import { IdCard } from "lucide-react";
import { EmptyState, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import { getSessionUser } from "@/lib/auth";
import { getCardsAdmin } from "@/lib/admin/cards";
import { getProfilesAdmin } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

export default async function MemberCardsPage() {
  const me = await getSessionUser();
  if (!me?.profile) redirect("/dang-nhap");
  if (me.profile.role !== "admin") redirect("/admin");

  const [profilesRes, cardsRes] = await Promise.all([
    getProfilesAdmin(),
    getCardsAdmin(),
  ]);

  if (!profilesRes.ok) {
    return (
      <div className="grid gap-5">
        <PageHeader title="Thẻ nhân viên" description="Chọn người để tùy chỉnh và in thẻ." />
        <ErrorState message={profilesRes.message} detail={profilesRes.detail} />
      </div>
    );
  }

  const cardByProfile = new Map(
    (cardsRes.ok ? cardsRes.rows : []).map((c) => [c.profile_id, c]),
  );

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Thẻ nhân viên"
        description="Chọn một người để tùy chỉnh màu, trang trí nền, kích thước và in thẻ."
      />

      <Panel>
        <PanelHead
          title="Danh sách thành viên"
          subtitle={`${profilesRes.rows.length} người`}
          action={<IdCard size={18} className="text-primary" />}
        />
        {profilesRes.rows.length === 0 ? (
          <EmptyState title="Chưa có thành viên" description="Thêm thành viên để tạo thẻ." />
        ) : (
          <ul className="divide-y divide-line">
            {profilesRes.rows.map((p) => {
              const card = cardByProfile.get(p.id);
              return (
                <li key={p.id}>
                  <Link
                    href={`/admin/the-nhan-vien/${p.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-muted"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{p.full_name || p.email}</p>
                      <p className="truncate text-xs text-ink/60">
                        {card?.position || "Chưa có chức vụ trên thẻ"}
                        {card?.employee_code ? ` · ${card.employee_code}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-primary">Sửa thẻ</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}