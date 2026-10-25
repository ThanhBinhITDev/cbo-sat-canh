import Link from "next/link";
import { Phone, MessageCircle, Mail, Trash2, Inbox, RotateCcw } from "lucide-react";
import { Flash, PageHeader, Panel, PanelHead, EmptyState } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { getContactsAdmin, getDeletedContactsAdmin, TRASH_RETENTION_DAYS } from "@/lib/admin/data";
import {
  deleteContactMessage,
  updateContactStatus,
  restoreContactMessage,
  purgeContactMessage,
} from "@/lib/admin/actions";
import { ToastForm } from "@/components/admin/ProfileForms";
import { getSessionUser } from "@/lib/auth";
import { SERVICE_OPTIONS, type ContactStatus } from "@/lib/types";
import { formatTime } from "@/lib/format";

const FILTERS = [
  { value: "", label: "Tất cả" },
  { value: "new", label: "Mới" },
  { value: "replied", label: "Đã trả lời" },
  { value: "archived", label: "Đã lưu trữ" },
  { value: "trash", label: "Thùng rác" },
];

/** Số ngày còn lại trước khi câu hỏi ở thùng rác bị xoá vĩnh viễn. */
function daysLeft(deletedAt: string): number {
  const deleted = new Date(deletedAt).getTime();
  const cutoff = deleted + TRASH_RETENTION_DAYS * 86_400_000;
  return Math.max(0, Math.ceil((cutoff - Date.now()) / 86_400_000));
}

const SERVICE_LABELS = Object.fromEntries(SERVICE_OPTIONS.map((o) => [o.value, o.label]));

const STATUS_BADGE: Record<ContactStatus, { cls: string; label: string }> = {
  new: { cls: "badge-green", label: "Mới" },
  replied: { cls: "badge-blue", label: "Đã trả lời" },
  archived: { cls: "badge-gray", label: "Đã lưu trữ" },
};

export default async function ContactMessagesPage({
  searchParams,
}: PageProps<"/admin/cau-hoi">) {
  const sp = await searchParams;
  const status = typeof sp.trang_thai === "string" ? sp.trang_thai : "";
  const isTrash = status === "trash";

  const [activeResult, trashResult, user] = await Promise.all([
    getContactsAdmin(),
    isTrash ? getDeletedContactsAdmin() : Promise.resolve(null),
    getSessionUser(),
  ]);
  const result = activeResult;
  const role = user?.profile?.role;
  const canEdit = role === "admin" || role === "editor";
  const canDelete = role === "admin";
  const selectedId = typeof sp.chon === "string" ? sp.chon : "";

  // Tab thùng rác lấy dữ liệu từ trashResult, các tab còn lại từ result.
  const rows = isTrash
    ? (trashResult?.ok ? trashResult.rows : [])
    : result.ok
      ? result.rows.filter((r) => (status ? r.status === status : true))
      : [];
  const selected = isTrash
    ? (trashResult?.ok ? trashResult.rows.find((r) => r.id === selectedId) : undefined)
    : result.ok
      ? result.rows.find((r) => r.id === selectedId)
      : undefined;
  const activeCount = result.ok ? result.rows.length : 0;
  const trashCount = trashResult?.ok ? trashResult.rows.length : 0;

  const basePath = (s: string, id?: string) =>
    `/admin/cau-hoi?trang_thai=${encodeURIComponent(s)}${id ? `&chon=${id}` : ""}`;

  return (
    <>
      <PageHeader
        title="Câu hỏi liên hệ"
        description="Tin nhắn gửi từ biểu mẫu liên hệ ở trang khách."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
            <Inbox size={15} /> {activeCount} câu hỏi
          </span>
        }
      />

      <Flash
        flash={typeof sp.flash === "string" ? sp.flash : undefined}
        error={typeof sp.err === "string" ? sp.err : undefined}
      />

      {(!result.ok || (isTrash && !trashResult?.ok)) ? (
        <ErrorState
          message={(!result.ok ? result.message : trashResult?.ok ? "" : (trashResult as { message: string }).message) || "Có lỗi xảy ra."}
          detail={!result.ok ? result.detail : trashResult?.ok ? undefined : (trashResult as { detail?: string }).detail}
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {FILTERS.filter((f) => f.value !== "trash").map((f) => (
              <Link
                key={f.value}
                href={basePath(f.value)}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  status === f.value
                    ? "bg-primary text-white"
                    : "border border-line bg-white text-ink/65 hover:border-primary hover:text-primary"
                }`}
              >
                {f.label}
                <span className="ml-2 opacity-70">
                  {f.value
                    ? result.rows.filter((r) => r.status === f.value).length
                    : result.rows.length}
                </span>
              </Link>
            ))}

            {canDelete && (
              <Link
                href={basePath("trash")}
                className={`ml-auto rounded-xl px-4 py-2 text-sm font-bold transition ${
                  isTrash
                    ? "bg-amber-500 text-white"
                    : "border border-line bg-white text-ink/65 hover:border-amber-500 hover:text-amber-600"
                }`}
              >
                <Trash2 size={14} className="mr-1 inline" />
                Thùng rác
                <span className="ml-2 opacity-70">{trashCount}</span>
              </Link>
            )}
          </div>

          {isTrash && (
            <p className="mb-4 rounded-xl bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700">
              Câu hỏi bị xoá sẽ nằm ở thùng rác {TRASH_RETENTION_DAYS} ngày trước khi bị xoá
              vĩnh viễn. Bạn có thể khôi phục trong thời gian này.
            </p>
          )}

          <div className="grid gap-5 xl:grid-cols-[1.5fr,1fr]">
            <Panel>
              <PanelHead
                title={isTrash ? "Thùng rác" : "Danh sách"}
                subtitle={`${rows.length} câu hỏi`}
              />
              {rows.length === 0 ? (
                <EmptyState
                  title={isTrash ? "Thùng rác trống" : "Chưa có câu hỏi nào"}
                  description={
                    isTrash
                      ? "Chưa có câu hỏi nào bị xoá. Câu hỏi bị xoá sẽ nằm ở đây trong " +
                        TRASH_RETENTION_DAYS +
                        " ngày."
                      : "Câu hỏi từ trang Liên hệ sẽ tự động xuất hiện tại đây."
                  }
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table-admin">
                    <thead>
                      <tr>
                        <th>Tên</th>
                        <th>Số điện thoại</th>
                        <th>Dịch vụ</th>
                        <th>Nội dung</th>
                        {isTrash ? <th>Còn lại</th> : <th>Trạng thái</th>}
                        <th>Thời gian</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.id} className="cursor-pointer">
                          <td>
                            <Link href={basePath(status, row.id)} className="block">
                              <span className="flex items-center gap-2 font-semibold">
                                {row.status === "new" && (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                                )}
                                {row.name}
                              </span>
                            </Link>
                          </td>
                          <td>
                            <a
                              href={`tel:${row.phone.replace(/\D/g, "")}`}
                              className="font-semibold text-primary-dark hover:underline"
                            >
                              {row.phone}
                            </a>
                          </td>
                          <td className="text-ink/70">
                            {SERVICE_LABELS[row.service_interest ?? ""] ?? row.service_interest ?? "—"}
                          </td>
                          <td className="max-w-[16rem]">
                            <Link
                              href={basePath(status, row.id)}
                              className="block truncate text-ink/65 hover:text-primary"
                            >
                              {row.message}
                            </Link>
                          </td>
                          {isTrash ? (
                            <td>
                              {(() => {
                                const left = daysLeft(row.deleted_at ?? "");
                                return (
                                  <span
                                    className={`badge ${left <= 2 ? "badge-red" : "badge-gray"}`}
                                  >
                                    {left} ngày
                                  </span>
                                );
                              })()}
                            </td>
                          ) : (
                            <td>
                              <span className={`badge ${STATUS_BADGE[row.status].cls}`}>
                                {STATUS_BADGE[row.status].label}
                              </span>
                            </td>
                          )}
                          <td className="whitespace-nowrap text-ink/60">
                            {isTrash
                              ? formatTime(row.deleted_at)
                              : formatTime(row.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <div className="xl:sticky xl:top-24 xl:h-fit">
              {!selected ? (
                <Panel>
                  <EmptyState
                    title="Chọn một câu hỏi"
                    description="Bấm vào một dòng để xem đầy đủ nội dung, gọi hoặc nhắn Zalo cho người gửi."
                  />
                </Panel>
              ) : (
                <Panel>
                  <PanelHead
                    title={isTrash ? "Câu hỏi trong thùng rác" : "Chi tiết câu hỏi"}
                    subtitle={
                      isTrash
                        ? `Xoá lúc ${formatTime(selected.deleted_at)} · còn ${daysLeft(
                            selected.deleted_at ?? "",
                          )} ngày`
                        : formatTime(selected.created_at)
                    }
                  />
                  <div className="space-y-4 p-5">
                    <div className="rounded-2xl bg-muted p-4">
                      <p className="text-lg font-extrabold">{selected.name}</p>
                      <p className="mt-0.5 text-sm font-semibold text-primary-dark">
                        {selected.phone}
                      </p>
                      {selected.email && (
                        <p className="break-all text-sm text-ink/65">{selected.email}</p>
                      )}
                      <p className="mt-2 text-xs uppercase tracking-wide text-ink/50">
                        Quan tâm:{" "}
                        {SERVICE_LABELS[selected.service_interest ?? ""] ??
                          selected.service_interest ??
                          "Chưa chọn"}
                      </p>
                    </div>

                    <div>
                      <p className="label">Nội dung</p>
                      <p className="whitespace-pre-wrap rounded-2xl border border-line p-4 text-sm leading-relaxed">
                        {selected.message}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`tel:${selected.phone.replace(/\D/g, "")}`}
                        className="btn btn-primary px-4 py-2 text-xs"
                      >
                        <Phone size={15} /> Gọi
                      </a>
                      <a
                        href={`https://zalo.me/${selected.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost px-4 py-2 text-xs"
                      >
                        <MessageCircle size={15} /> Nhắn Zalo
                      </a>
                      {selected.email && (
                        <a
                          href={`mailto:${selected.email}`}
                          className="btn btn-ghost px-4 py-2 text-xs"
                        >
                          <Mail size={15} /> Gửi email
                        </a>
                      )}
                    </div>

                    {isTrash ? (
                      canDelete && (
                        <div className="space-y-2 border-t border-line pt-4">
                          <p className="label">Thao tác</p>
                          <ToastForm action={restoreContactMessage} loading="Đang khôi phục...">
                            <input type="hidden" name="id" value={selected.id} />
                            <button
                              type="submit"
                              className="btn btn-primary w-full px-4 py-2 text-xs"
                            >
                              <RotateCcw size={15} /> Khôi phục
                            </button>
                          </ToastForm>
                          <ToastForm action={purgeContactMessage} loading="Đang xoá vĩnh viễn...">
                            <input type="hidden" name="id" value={selected.id} />
                            <ConfirmSubmit confirmText="Xoá vĩnh viễn? Hành động này không thể hoàn tác.">
                              <Trash2 size={15} /> Xoá vĩnh viễn
                            </ConfirmSubmit>
                          </ToastForm>
                          <p className="text-xs text-ink/50">
                            Câu hỏi sẽ tự xoá vĩnh viễn sau {TRASH_RETENTION_DAYS} ngày. Khôi
                            phục để đưa về danh sách chính.
                          </p>
                        </div>
                      )
                    ) : canEdit ? (
                      <div className="space-y-2 border-t border-line pt-4">
                        <p className="label">Cập nhật trạng thái</p>
                        <div className="grid gap-2 sm:grid-cols-3">
                          {(["new", "replied", "archived"] as ContactStatus[]).map((value) => (
                            <ToastForm key={value} action={updateContactStatus} loading="Đang cập nhật trạng thái...">
                              <input type="hidden" name="id" value={selected.id} />
                              <input type="hidden" name="status" value={value} />
                              <button
                                type="submit"
                                disabled={selected.status === value}
                                className={`w-full rounded-xl px-3 py-2 text-xs font-bold transition disabled:opacity-50 ${
                                  selected.status === value
                                    ? "bg-primary text-white"
                                    : "border border-line text-ink/70 hover:border-primary hover:text-primary"
                                }`}
                              >
                                {STATUS_BADGE[value].label}
                              </button>
                            </ToastForm>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="border-t border-line pt-4">
                        <p className="label">Trạng thái</p>
                        <span className={`badge ${STATUS_BADGE[selected.status].cls}`}>
                          {STATUS_BADGE[selected.status].label}
                        </span>
                        <p className="mt-2 text-xs text-ink/50">
                          Cộng tác viên chỉ xem — không đổi được trạng thái.
                        </p>
                      </div>
                    )}

                    {!isTrash && canDelete && (
                      <div className="border-t border-line pt-4">
                        <ToastForm action={deleteContactMessage} loading="Đang chuyển vào thùng rác...">
                          <input type="hidden" name="id" value={selected.id} />
                          <ConfirmSubmit confirmText="Chuyển câu hỏi này vào thùng rác?">
                            <Trash2 size={15} /> Xoá câu hỏi
                          </ConfirmSubmit>
                        </ToastForm>
                        <p className="mt-2 text-xs text-ink/50">
                          Chỉ quản trị viên mới xoá được. Câu hỏi được lưu {TRASH_RETENTION_DAYS}{" "}
                          ngày trong thùng rác trước khi xoá vĩnh viễn.
                        </p>
                      </div>
                    )}
                  </div>
                </Panel>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
