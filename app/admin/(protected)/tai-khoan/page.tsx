import Link from "next/link";
import { UserPlus, ShieldCheck, Ban, Check, Pencil } from "lucide-react";
import { Flash, PageHeader, Panel, PanelHead, EmptyState } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import AccountCreateForm from "@/components/admin/AccountCreateForm";
import { ToastForm } from "@/components/admin/ProfileForms";
import { getProfilesAdmin } from "@/lib/admin/data";
import { getPositions } from "@/lib/admin/positions";
import { toggleAccountActive, updateAccountRole, toggleManageTasks } from "@/lib/admin/actions";
import { updateAccountPosition } from "@/lib/admin/position-actions";
import { getSessionUser } from "@/lib/auth";
import { ROLE_LABELS, type Role } from "@/lib/types";
import { formatDate } from "@/lib/format";

const ROLE_BADGES: Record<Role, string> = {
  admin: "badge-blue",
  editor: "badge-green",
  collaborator: "badge-yellow",
};

export default async function AccountsPage({
  searchParams,
}: PageProps<"/admin/tai-khoan">) {
  const sp = await searchParams;
  const current = await getSessionUser();
  const [result, positionsRes] = await Promise.all([getProfilesAdmin(), getPositions()]);
  const positions = positionsRes.ok ? positionsRes.rows.filter((p) => p.is_active) : [];
  const positionById = new Map(positions.map((p) => [p.id, p]));

  return (
    <>
      <PageHeader
        title="Tài khoản"
        description="Quản lý người dùng và vai trò. Mọi thay đổi đều được ghi nhận theo RLS."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
            <ShieldCheck size={15} /> 3 vai trò
          </span>
        }
      />

      <Flash
        flash={typeof sp.flash === "string" ? sp.flash : undefined}
        error={typeof sp.err === "string" ? sp.err : undefined}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {(Object.keys(ROLE_LABELS) as Role[]).map((role) => (
          <div key={role} className="card p-4">
            <span className={`badge ${ROLE_BADGES[role]}`}>{ROLE_LABELS[role]}</span>
            <p className="mt-2 text-xs leading-relaxed text-ink/65">
              {role === "admin" &&
                "Toàn quyền: nội dung, giao diện, ảnh, tài khoản, xoá dữ liệu."}
              {role === "editor" &&
                "Quản lý bài viết, ảnh bài viết, trả lời câu hỏi liên hệ."}
              {role === "collaborator" &&
                "Chỉ xem câu hỏi liên hệ và danh sách đăng ký nhận tin."}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr,1fr]">
        {!result.ok ? (
          <ErrorState message={result.message} detail={result.detail} />
        ) : (
          <Panel>
            <PanelHead title="Người dùng" subtitle={`${result.rows.length} tài khoản`} />
            {result.rows.length === 0 ? (
              <EmptyState
                title="Chưa có tài khoản nào"
                description="Tạo tài khoản đầu tiên ở biểu mẫu bên phải."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="table-admin">
                  <thead>
                    <tr>
                      <th>Họ tên</th>
                      <th>Email</th>
                      <th>Chức vụ</th>
                      <th>Vai trò</th>
                      <th>Quyền cộng tác</th>
                      <th>Trạng thái</th>
                      <th>Tạo lúc</th>
                      <th className="text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row) => {
                      const isSelf = row.id === current?.id;
                      return (
                        <tr key={row.id}>
                          <td>
                            <div className="flex items-center gap-2.5">
                              {row.avatar_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={row.avatar_url}
                                  alt=""
                                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                                />
                              ) : (
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-black text-primary">
                                  {row.full_name.slice(0, 1).toUpperCase()}
                                </span>
                              )}
                              <span>
                                <span className="font-semibold">
                                  {row.full_name}
                                  {isSelf && (
                                    <span className="ml-1.5 text-xs font-bold text-ink/45">(bạn)</span>
                                  )}
                                </span>
                                {row.username && (
                                  <span className="block text-xs text-ink/50">
                                    @{row.username}
                                  </span>
                                )}
                              </span>
                            </div>
                          </td>
                          <td className="text-ink/70">{row.email}</td>
                          <td>
                            <ToastForm
                              action={updateAccountPosition}
                              loading="Đang cập nhật chức vụ..."
                            >
                              <input type="hidden" name="profile_id" value={row.id} />
                              <select
                                name="position_id"
                                defaultValue={row.position_id ?? ""}
                                className="select !w-auto !max-w-[190px] !py-1.5 !text-xs"
                                disabled={isSelf}
                              >
                                <option value="">— Chưa gán —</option>
                                {positions.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name}
                                  </option>
                                ))}
                              </select>
                              {!isSelf && (
                                <button
                                  type="submit"
                                  className="ml-1.5 rounded-lg border border-line px-2 py-1.5 text-[11px] font-bold text-ink/60 hover:border-primary hover:text-primary"
                                >
                                  Lưu
                                </button>
                              )}
                            </ToastForm>
                            {(() => {
                              const pos = row.position_id
                                ? positionById.get(row.position_id)
                                : undefined;
                              return pos ? (
                                <span className="mt-1 block text-[11px] text-ink/45">
                                  {pos.position_groups?.name ?? "—"}
                                </span>
                              ) : (
                                <span className="mt-1 block text-[11px] text-ink/45">
                                  Chưa có nhóm quyền
                                </span>
                              );
                            })()}
                          </td>
                          <td>
                            {isSelf ? (
                              <span className={`badge ${ROLE_BADGES[row.role]}`}>
                                {ROLE_LABELS[row.role]}
                              </span>
                            ) : (
                              <ToastForm action={updateAccountRole} loading="Đang cập nhật vai trò..." className="flex items-center gap-2">
                                <input type="hidden" name="id" value={row.id} />
                                <select
                                  name="role"
                                  defaultValue={row.role}
                                  className="select !w-auto !py-1.5 !text-xs"
                                >
                                  {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                                    <option key={r} value={r}>
                                      {ROLE_LABELS[r]}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="submit"
                                  className="rounded-lg border border-line px-2 py-1.5 text-[11px] font-bold text-ink/60 hover:border-primary hover:text-primary"
                                >
                                  Lưu
                                </button>
                              </ToastForm>
                            )}
                          </td>
                          <td>
                            {row.role === "admin" ? (
                              <span className="badge badge-blue">Toàn quyền</span>
                            ) : (
                              <ToastForm
                                action={toggleManageTasks}
                                loading="Đang cập nhật quyền cộng tác..."
                              >
                                <input type="hidden" name="id" value={row.id} />
                                <input
                                  type="hidden"
                                  name="can_manage_tasks"
                                  value={String(row.can_manage_tasks)}
                                />
                                <button
                                  type="submit"
                                  className={`badge ${
                                    row.can_manage_tasks ? "badge-green" : "badge-gray"
                                  }`}
                                  title="Bấm để bật/tắt quyền quản lý nhiệm vụ"
                                >
                                  {row.can_manage_tasks ? "Được cấp" : "Chưa cấp"}
                                </button>
                              </ToastForm>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${row.is_active ? "badge-green" : "badge-red"}`}>
                              {row.is_active ? "Hoạt động" : "Đã khóa"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap text-ink/60">
                            {formatDate(row.created_at)}
                          </td>
                          <td>
                            <div className="flex justify-end gap-2">
                              <Link
                                href={`/admin/tai-khoan/${row.id}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-bold text-ink/60 transition hover:border-primary hover:text-primary"
                              >
                                <Pencil size={13} /> Sửa
                              </Link>
                              {!isSelf && (
                                <ToastForm action={toggleAccountActive} loading="Đang cập nhật tài khoản...">
                                  <input type="hidden" name="id" value={row.id} />
                                  <input type="hidden" name="is_active" value={String(row.is_active)} />
                                  <ConfirmSubmit
                                    danger={row.is_active}
                                    confirmText={
                                      row.is_active
                                        ? `Khóa tài khoản ${row.email}? Người này sẽ bị đăng xuất ở lần đăng nhập sau.`
                                        : `Mở khóa tài khoản ${row.email}?`
                                    }
                                  >
                                    {row.is_active ? (
                                      <>
                                        <Ban size={15} /> Khóa
                                      </>
                                    ) : (
                                      <>
                                        <Check size={15} /> Mở khóa
                                      </>
                                    )}
                                  </ConfirmSubmit>
                                </ToastForm>
                              )}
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
        )}

        <div className="xl:sticky xl:top-24 xl:h-fit">
          <Panel>
            <PanelHead
              title="Thêm thành viên"
              subtitle="Tạo tài khoản Supabase Auth + hồ sơ vai trò"
              action={<UserPlus size={18} className="text-primary" />}
            />
            <div className="p-5">
              <AccountCreateForm />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
