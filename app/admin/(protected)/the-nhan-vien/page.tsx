import Link from "next/link";
import { redirect } from "next/navigation";
import { IdCard, Pencil, Users } from "lucide-react";
import { EmptyState, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import MemberCardForm from "@/components/admin/MemberCardForm";
import CardExports from "@/components/admin/CardExports";
import { getSessionUser } from "@/lib/auth";
import { getMyCard, getCardsAdmin } from "@/lib/admin/cards";
import { getProfilesAdmin } from "@/lib/admin/data";
import { getPositions } from "@/lib/admin/positions";
import { resolveCard, CARD_SIZE_LABELS } from "@/lib/card/model";
import { normalizeBrand, FALLBACK_LOGO_SQUARE } from "@/lib/brand";
import { getSettings } from "@/lib/settings";
import { ROLE_LABELS, type MemberCard } from "@/lib/types";
import { formatDate } from "@/lib/format";

export default async function MemberCardsPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");

  const isAdmin = user.profile.role === "admin";

  const [myCard, brand, positionsRes, cardsResult, profilesResult] = await Promise.all([
    getMyCard(user.id),
    getSettings().then((s) => normalizeBrand(s.brand)),
    getPositions(),
    isAdmin ? getCardsAdmin() : Promise.resolve(null),
    isAdmin ? getProfilesAdmin() : Promise.resolve(null),
  ]);

  const logoUrl = brand.logoSquare || FALLBACK_LOGO_SQUARE;
  const positions = positionsRes.ok ? positionsRes.rows : [];
  const positionById = new Map(positions.map((p) => [p.id, p]));
  const myPosition = user.profile.position_id
    ? (positionById.get(user.profile.position_id) ?? null)
    : null;

  const view = resolveCard(user.profile, myCard, myPosition);

  const cardByProfile = new Map<string, MemberCard>();
  if (cardsResult?.ok) {
    for (const row of cardsResult.rows) cardByProfile.set(row.profile_id, row);
  }

  const allRows = profilesResult?.ok ? profilesResult.rows : [];
  const activeRows = allRows.filter((p) => p.is_active);
  const allViews = activeRows.map((p) =>
    resolveCard(p, cardByProfile.get(p.id), p.position_id ? positionById.get(p.position_id) : null),
  );

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Thẻ nhân viên"
        description="Thẻ nội bộ dựng từ ảnh đại diện và chức vụ của bạn. Xuất PNG để chia sẻ, PDF để in."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
            <IdCard size={15} /> {ROLE_LABELS[user.profile.role]}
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

      {isAdmin && (
        <Panel>
          <PanelHead
            title="Thẻ của thành viên"
            subtitle="Xem và chỉnh thẻ của từng tài khoản nội bộ."
            action={<Users size={18} className="text-primary" />}
          />
          {!cardsResult?.ok ? (
            <div className="p-5">
              <ErrorState
                message={cardsResult?.message ?? "Không đọc được dữ liệu."}
                detail={cardsResult?.detail}
              />
            </div>
          ) : !profilesResult?.ok ? (
            <div className="p-5">
              <ErrorState
                message={profilesResult?.message ?? "Không đọc được dữ liệu."}
                detail={profilesResult?.detail}
              />
            </div>
          ) : allRows.length === 0 ? (
            <EmptyState
              title="Chưa có tài khoản nào"
              description="Tạo tài khoản ở trang Tài khoản để cấp thẻ nhân viên."
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
                <p className="text-xs text-ink/60">
                  {cardByProfile.size}/{allRows.length} tài khoản đã cấu hình thẻ. Xuất hàng loạt
                  chỉ gồm {allViews.length} tài khoản đang hoạt động.
                </p>
                <CardExports views={allViews} logoUrl={logoUrl} bulk />
              </div>
              <div className="overflow-x-auto">
                <table className="table-admin">
                  <thead>
                    <tr>
                      <th>Thành viên</th>
                      <th>Chức vụ</th>
                      <th>Cỡ thẻ</th>
                      <th>Kiểu</th>
                      <th>Thẻ</th>
                      <th>Cập nhật</th>
                      <th className="text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allRows.map((p) => {
                      const card = cardByProfile.get(p.id) ?? null;
                      const pos = p.position_id ? positionById.get(p.position_id) : undefined;
                      const row = resolveCard(p, card, pos);
                      return (
                        <tr key={p.id}>
                          <td>
                            <div className="flex items-center gap-2.5">
                              {p.avatar_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={p.avatar_url}
                                  alt=""
                                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                                />
                              ) : (
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-black text-primary">
                                  {row.fullName.slice(0, 1).toUpperCase()}
                                </span>
                              )}
                              <span>
                                <span className="font-semibold">{row.fullName}</span>
                                <span className="block text-xs text-ink/50">{p.email}</span>
                              </span>
                            </div>
                          </td>
                          <td className="text-ink/70">{row.position}</td>
                          <td className="whitespace-nowrap text-xs text-ink/60">
                            {CARD_SIZE_LABELS[row.size].replace(" (dọc)", "")}
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                row.style === "executive" ? "badge-blue" : "badge-gray"
                              }`}
                            >
                              {row.style === "executive" ? "Ban điều hành" : "Thành viên"}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${card ? "badge-green" : "badge-gray"}`}>
                              {card ? "Đã cấu hình" : "Mặc định"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap text-ink/60">
                            {formatDate(card?.updated_at ?? null)}
                          </td>
                          <td>
                            <div className="flex justify-end">
                              <Link
                                href={`/admin/the-nhan-vien/${p.id}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-bold text-ink/60 transition hover:border-primary hover:text-primary"
                              >
                                <Pencil size={13} /> Xem / sửa
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Panel>
      )}
    </div>
  );
}