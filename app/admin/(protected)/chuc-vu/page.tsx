import Link from "next/link";
import { IdCard, Pencil, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { EmptyState, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { ErrorState, Notice } from "@/components/admin/States";
import { ToastForm } from "@/components/admin/ProfileForms";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import PositionGroupForm from "@/components/admin/positions/PositionGroupForm";
import PositionForm from "@/components/admin/positions/PositionForm";
import { getSessionUser } from "@/lib/auth";
import { getPositionGroups, getPositionUsage, getPositions } from "@/lib/admin/positions";
import { getCardThemes } from "@/lib/admin/card-themes";
import { deletePosition, deletePositionGroup } from "@/lib/admin/position-actions";
import { ROLE_LABELS, PERMISSION_LABELS, type Permission } from "@/lib/types";

export default async function PositionsPage() {
  const user = await getSessionUser();
  if (!user?.profile || user.profile.role !== "admin") {
    return (
      <Notice
        title="Không có quyền truy cập"
        description="Chỉ quản trị viên mới quản lý được chức vụ và nhóm quyền."
      />
    );
  }

  const [groupsRes, positionsRes, usage, themesRes] = await Promise.all([
    getPositionGroups(),
    getPositions(),
    getPositionUsage(),
    getCardThemes(true),
  ]);

  const groups = groupsRes.ok ? groupsRes.rows : [];
  const positions = positionsRes.ok ? positionsRes.rows : [];
  const themes = themesRes.ok ? themesRes.rows : [];

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Chức vụ & nhóm quyền"
        description="Chức vụ của tổ chức được in trên thẻ nhân viên. Mỗi chức vụ thuộc một nhóm quyền; nhóm quyền quyết định vai trò và bộ quyền của tài khoản."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
            <ShieldCheck size={15} /> {groups.length} nhóm · {positions.length} chức vụ
          </span>
        }
      />

      {!groupsRes.ok ? (
        <ErrorState message={groupsRes.message} detail={groupsRes.detail} />
      ) : !positionsRes.ok ? (
        <ErrorState message={positionsRes.message} detail={positionsRes.detail} />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[1.25fr,1fr]">
          {/* Cột trái: danh mục chức vụ */}
          <div className="grid content-start gap-5">
            <Panel>
              <PanelHead
                title="Danh mục chức vụ"
                subtitle={`${positions.length} chức vụ — mặc định ghi lên thẻ của tài khoản`}
                action={<IdCard size={18} className="text-primary" />}
              />
              {positions.length === 0 ? (
                <EmptyState
                  title="Chưa có chức vụ"
                  description="Thêm chức vụ đầu tiên bằng biểu mẫu bên phải."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table-admin">
                    <thead>
                      <tr>
                        <th>Chức vụ</th>
                        <th>Nhóm quyền</th>
                        <th>Kiểu thẻ</th>
                        <th>Tài khoản</th>
                        <th>Trạng thái</th>
                        <th className="text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {positions.map((p) => {
                        const used = usage[p.id] ?? 0;
                        return (
                          <tr key={p.id}>
                            <td>
                              <span className="font-semibold">{p.name}</span>
                              <span className="block font-mono text-xs text-ink/45">
                                {p.key}
                              </span>
                            </td>
                            <td className="text-ink/70">
                              {p.position_groups?.name ?? "—"}
                              {p.position_groups && (
                                <span className="block text-xs text-ink/45">
                                  {ROLE_LABELS[p.position_groups.role]}
                                </span>
                              )}
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  p.card_style === "executive" ? "badge-blue" : "badge-gray"
                                }`}
                              >
                                {p.card_style === "executive" ? "Ban điều hành" : "Thành viên"}
                              </span>
                            </td>
                            <td className="text-ink/70">{used}</td>
                            <td>
                              <span
                                className={`badge ${p.is_active ? "badge-green" : "badge-gray"}`}
                              >
                                {p.is_active ? "Đang dùng" : "Tạm dừng"}
                              </span>
                            </td>
                            <td>
                              <div className="flex justify-end gap-2">
                                <Link
                                  href={`/admin/chuc-vu/${p.id}`}
                                  className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-line px-3 text-xs font-bold text-ink/70 transition hover:border-primary hover:text-primary"
                                >
                                  <Pencil size={13} /> Sửa
                                </Link>
                                <ToastForm action={deletePosition} loading="Đang xoá chức vụ...">
                                  <input type="hidden" name="id" value={p.id} />
                                  <ConfirmSubmit
                                    disabled={used > 0}
                                    confirmText={`Xoá chức vụ "${p.name}"?`}
                                  >
                                    <Trash2 size={13} />
                                  </ConfirmSubmit>
                                </ToastForm>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel>
              <PanelHead
                title="Nhóm quyền"
                subtitle={`${groups.length} nhóm — dùng chung cho nhiều chức vụ`}
                action={<ShieldCheck size={18} className="text-primary" />}
              />
              {groups.length === 0 ? (
                <EmptyState
                  title="Chưa có nhóm quyền"
                  description="Thêm nhóm quyền bằng biểu mẫu bên phải."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {groups.map((g) => (
                    <li key={g.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{g.name}</span>
                        <span className="badge badge-blue">{ROLE_LABELS[g.role]}</span>
                        {g.can_manage_tasks && (
                          <span className="badge badge-green">Quản lý nhiệm vụ</span>
                        )}
                        {!g.is_active && <span className="badge badge-gray">Tạm dừng</span>}
                        <div className="ml-auto flex gap-2">
                          <Link
                            href={`/admin/chuc-vu/nhom/${g.id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-line px-3 text-xs font-bold text-ink/70 transition hover:border-primary hover:text-primary"
                          >
                            <Pencil size={13} /> Sửa
                          </Link>
                          <ToastForm
                            action={deletePositionGroup}
                            loading="Đang xoá nhóm quyền..."
                          >
                            <input type="hidden" name="id" value={g.id} />
                            <ConfirmSubmit confirmText={`Xoá nhóm quyền "${g.name}"?`}>
                              <Trash2 size={13} />
                            </ConfirmSubmit>
                          </ToastForm>
                        </div>
                      </div>
                      {g.description && (
                        <p className="mt-1 text-xs text-ink/60">{g.description}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {g.permissions.length === 0 ? (
                          <span className="text-xs text-ink/45">Chưa gán quyền nào</span>
                        ) : (
                          g.permissions.map((key) => (
                            <span
                              key={key}
                              className="rounded-lg bg-muted px-2 py-1 text-[11px] font-semibold text-ink/70"
                            >
                              {PERMISSION_LABELS[key as Permission] ?? key}
                            </span>
                          ))
                        )}
                      </div>
                      <p className="mt-2 text-xs text-ink/45">
                        {positions.filter((p) => p.group_id === g.id).length} chức vụ trong nhóm này
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          {/* Cột phải: biểu mẫu */}
          <div className="grid content-start gap-5">
            <Panel>
              <PanelHead
                title="Thêm chức vụ"
                subtitle="Chức vụ in trên thẻ nhân viên"
                action={<Plus size={18} className="text-primary" />}
              />
              <PositionForm groups={groups} />
            </Panel>

            <Panel>
              <PanelHead
                title="Thêm nhóm quyền"
                subtitle="Gom nhiều chức vụ dùng chung một bộ quyền"
                action={<Users size={18} className="text-primary" />}
              />
              <PositionGroupForm themes={themes} />
            </Panel>

            <div className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
              Đổi nhóm quyền của một chức vụ sẽ áp dụng cho các chức vụ đang dùng
              nhóm đó. Gán chức vụ cho tài khoản ở trang{" "}
              <Link href="/admin/tai-khoan" className="font-bold text-primary">
                Tài khoản
              </Link>
              .
            </div>
          </div>
        </div>
      )}
    </div>
  );
}