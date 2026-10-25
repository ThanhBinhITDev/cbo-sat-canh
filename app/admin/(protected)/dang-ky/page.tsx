import { Mail, Phone, Trash2, UserCheck, UserPlus } from "lucide-react";
import { EmptyState, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { ErrorState, Notice } from "@/components/admin/States";
import { ToastForm } from "@/components/admin/ProfileForms";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import ReviewForm from "@/components/admin/account-requests/ReviewForm";
import { getSessionUser } from "@/lib/auth";
import { getAccountRequests } from "@/lib/admin/account-requests";
import { getPositions } from "@/lib/admin/positions";
import { deleteAccountRequest } from "@/lib/admin/account-request-actions";
import { ACCOUNT_REQUEST_STATUS_LABELS, type AccountRequestStatus } from "@/lib/types";
import { formatTime } from "@/lib/format";

const STATUS_BADGE: Record<AccountRequestStatus, string> = {
  pending: "badge-yellow",
  approved: "badge-green",
  rejected: "badge-gray",
};

export default async function AccountRequestsPage() {
  const user = await getSessionUser();
  if (!user?.profile || user.profile.role !== "admin") {
    return (
      <Notice
        title="Không có quyền truy cập"
        description="Chỉ quản trị viên mới duyệt được đơn đăng ký."
      />
    );
  }

  const [result, positionsRes] = await Promise.all([getAccountRequests(), getPositions(true)]);
  const positions = positionsRes.ok ? positionsRes.rows : [];

  const rows = result.ok ? result.rows : [];
  const pending = rows.filter((r) => r.status === "pending");
  const processed = rows.filter((r) => r.status !== "pending");

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Duyệt đăng ký"
        description="Đơn xin mở tài khoản gửi từ trang /dang-ky. Kiểm tra thông tin rồi duyệt để tạo tài khoản nội bộ."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
            <UserPlus size={15} /> {pending.length} chờ duyệt
          </span>
        }
      />

      {!result.ok ? (
        <ErrorState message={result.message} detail={result.detail} />
      ) : (
        <div className="grid gap-5">
          <Panel>
            <PanelHead
              title="Chờ duyệt"
              subtitle={`${pending.length} đơn`}
              action={<UserCheck size={18} className="text-primary" />}
            />
            {pending.length === 0 ? (
              <EmptyState
                title="Không có đơn nào chờ duyệt"
                description="Đơn mới gửi từ trang đăng ký sẽ xuất hiện ở đây."
              />
            ) : (
              <ul className="divide-y divide-line">
                {pending.map((req) => (
                  <li key={req.id}>
                    <div className="px-5 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-bold">{req.full_name}</p>
                          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/65">
                            <a href={`mailto:${req.email}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                              <Mail size={13} /> {req.email}
                            </a>
                            {req.phone && (
                              <a href={`tel:${req.phone}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                                <Phone size={13} /> {req.phone}
                              </a>
                            )}
                          </div>
                          {req.message && (
                            <p className="mt-2 max-w-2xl rounded-xl bg-muted px-3 py-2 text-xs leading-relaxed text-ink/75">
                              {req.message}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs text-ink/50">{formatTime(req.created_at)}</span>
                          <ToastForm action={deleteAccountRequest} loading="Đang xoá đơn...">
                            <input type="hidden" name="id" value={req.id} />
                            <ConfirmSubmit confirmText={`Xoá đơn của "${req.full_name}"?`}>
                              <Trash2 size={13} />
                            </ConfirmSubmit>
                          </ToastForm>
                        </div>
                      </div>
                    </div>
                    <ReviewForm request={req} positions={positions} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <PanelHead title="Đã xử lý" subtitle={`${processed.length} đơn`} />
            {processed.length === 0 ? (
              <EmptyState
                title="Chưa có đơn nào được xử lý"
                description="Các đơn đã duyệt hoặc từ chối sẽ được lưu ở đây."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="table-admin">
                  <thead>
                    <tr>
                      <th>Người gửi</th>
                      <th>Liên hệ</th>
                      <th>Trạng thái</th>
                      <th>Ghi chú</th>
                      <th>Xử lý lúc</th>
                      <th className="text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processed.map((req) => (
                      <tr key={req.id}>
                        <td className="font-semibold">{req.full_name}</td>
                        <td className="text-ink/70">
                          <span className="block">{req.email}</span>
                          {req.phone && <span className="block text-xs">{req.phone}</span>}
                        </td>
                        <td>
                          <span className={`badge ${STATUS_BADGE[req.status]}`}>
                            {ACCOUNT_REQUEST_STATUS_LABELS[req.status]}
                          </span>
                        </td>
                        <td className="max-w-[240px] truncate text-ink/65">{req.review_note ?? "—"}</td>
                        <td className="whitespace-nowrap text-ink/60">{formatTime(req.reviewed_at)}</td>
                        <td>
                          <div className="flex justify-end">
                            <ToastForm action={deleteAccountRequest} loading="Đang xoá đơn...">
                              <input type="hidden" name="id" value={req.id} />
                              <ConfirmSubmit confirmText={`Xoá đơn của "${req.full_name}"?`}>
                                <Trash2 size={13} />
                              </ConfirmSubmit>
                            </ToastForm>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
