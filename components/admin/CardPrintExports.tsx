"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  Check,
  Eye,
  FileArchive,
  Loader2,
  Pencil,
  Printer,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { brandImageUrl } from "@/lib/brand";
import {
  deleteCardRequest,
  updateCardRequestSizes,
  updateCardRequestStatus,
} from "@/lib/admin/card-request-actions";
import { confirmDialog } from "@/lib/swal";
import { type CardLogoOption, type CardPrintSettings } from "@/lib/card/config";
import { CARD_SIZES, cardFileBase } from "@/lib/card/model";
import { cardRequestToView } from "@/lib/card/request-view";
import {
  buildZip,
  cardDuplexSheetPdfBlob,
  cardPairPdfBlob,
  downloadBlob,
  readCardTheme,
  type ByteArray,
  type CardBackInfo,
} from "@/lib/card/render";
import {
  CARD_REQUEST_STATUS_LABELS,
  type CardRequest,
  type CardRequestStatus,
  type CardSize,
} from "@/lib/types";

const BADGE: Record<CardRequestStatus, string> = {
  pending: "badge-yellow",
  approved: "badge-green",
  printed: "badge-gray",
  rejected: "badge-red",
};

type Props = {
  rows: CardRequest[];
  logoOptions: CardLogoOption[];
  print: CardPrintSettings;
  backInfo: CardBackInfo;
};

export default function CardPrintExports({
  rows,
  logoOptions,
  print,
  backInfo,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(() =>
    rows.filter((r) => r.status !== "rejected").map((r) => r.id),
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [bulkSize, setBulkSize] = useState<CardSize>("standard");

  const selectedRows = rows.filter((row) => selected.includes(row.id));
  const allChecked = rows.length > 0 && selected.length === rows.length;

  const toView = (row: CardRequest) => cardRequestToView(row, logoOptions);

  const run = async (label: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(label);
    try {
      await toast.promise(fn(), {
        loading: `${label}...`,
        success: "Đã xuất xong.",
        error: (e: unknown) => (e instanceof Error ? e.message : "Không xuất được PDF."),
      });
    } catch {
      /* toast đã hiển thị lỗi */
    } finally {
      setBusy(null);
    }
  };

  const mark = async (row: CardRequest, status: CardRequestStatus) => {
    if (busy) return;
    setBusy(`Cập nhật ${row.full_name}`);
    try {
      const formData = new FormData();
      formData.set("id", row.id);
      formData.set("status", status);
      const result = await updateCardRequestStatus(formData);
      if (!result.ok) throw new Error(result.message || "Không cập nhật được.");
      toast.success(`Đã đánh dấu ${row.full_name}: ${CARD_REQUEST_STATUS_LABELS[status]}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không cập nhật được.");
    } finally {
      setBusy(null);
    }
  };

  const remove = async (row: CardRequest) => {
    if (busy) return;
    const ok = await confirmDialog({
      title: "Xoá yêu cầu thẻ",
      text: `Xoá thẻ của ${row.full_name}? Có thể xoá ở mọi trạng thái.`,
      confirmButtonText: "Xoá thẻ",
    });
    if (!ok) return;

    setBusy(`Xoá ${row.full_name}`);
    try {
      const formData = new FormData();
      formData.set("id", row.id);
      const result = await deleteCardRequest(formData);
      if (!result.ok) throw new Error(result.message || "Không xoá được thẻ.");
      toast.success(result.message || "Đã xoá thẻ.");
      setSelected((prev) => prev.filter((id) => id !== row.id));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không xoá được thẻ.");
    } finally {
      setBusy(null);
    }
  };

  const applyBulkSize = async () => {
    if (busy || selectedRows.length === 0) return;
    setBusy("Đang đổi kích thước");
    try {
      const formData = new FormData();
      for (const row of selectedRows) formData.append("ids", row.id);
      formData.set("size", bulkSize);
      const result = await updateCardRequestSizes(formData);
      if (!result.ok) throw new Error(result.message || "Không đổi được kích thước.");
      toast.success(result.message || "Đã đổi kích thước thẻ.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không đổi được kích thước.");
    } finally {
      setBusy(null);
    }
  };

  const exportGroup = () =>
    void run("Đang gộp A4", async () => {
      const views = selectedRows.map(toView);
      if (views.length === 0) throw new Error("Chọn ít nhất một thẻ để in.");
      const blob = await cardDuplexSheetPdfBlob(
        views,
        views,
        readCardTheme(),
        null,
        backInfo,
        { marginMm: print.marginMm, gapMm: print.gapMm },
      );
      downloadBlob(blob, "the-nhan-vien-A4-2-mat.pdf");
    });

  const exportIndividual = () =>
    void run("Đang xuất từng thẻ", async () => {
      const views = selectedRows.map(toView);
      if (views.length === 0) throw new Error("Chọn ít nhất một thẻ để in.");
      const files: { name: string; data: ByteArray }[] = [];
      for (const view of views) {
        const blob = await cardPairPdfBlob([view], readCardTheme(), null, backInfo);
        files.push({
          name: `${cardFileBase(view)}-2-mat.pdf`,
          data: new Uint8Array(await blob.arrayBuffer()),
        });
      }
      downloadBlob(buildZip(files), "the-nhan-vien-tung-nguoi.zip");
    });

  return (
    <div className="grid gap-4">
      <div
        data-tour="admin-card-toolbar"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-muted/40 px-4 py-3"
      >
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={allChecked}
            onChange={() => setSelected(allChecked ? [] : rows.map((r) => r.id))}
            className="h-4 w-4 accent-[var(--brand-primary)]"
          />
          Chọn tất cả ({rows.length})
        </label>
        <p className="text-xs text-ink/60">Đã chọn {selectedRows.length} thẻ</p>
        <div
          data-tour="admin-card-export"
          className="ml-auto flex flex-wrap items-center gap-2"
        >
          <label className="flex items-center gap-2 text-xs font-semibold text-ink/70">
            Kích thước
            <select
              value={bulkSize}
              onChange={(e) => setBulkSize(e.target.value as CardSize)}
              className="select !w-auto !py-2 !text-sm"
              aria-label="Kích thước thẻ hàng loạt"
            >
              {(Object.keys(CARD_SIZES) as CardSize[]).map((value) => (
                <option key={value} value={value}>
                  {CARD_SIZES[value].label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={Boolean(busy) || selectedRows.length === 0}
            onClick={() => void applyBulkSize()}
            className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang đổi kích thước" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Check size={16} />
            )}
            Đổi kích thước
          </button>
          <button
            type="button"
            disabled={Boolean(busy) || selectedRows.length === 0}
            onClick={exportGroup}
            className="btn btn-primary !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang gộp A4" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Printer size={16} />
            )}
            Gộp A4 hai mặt
          </button>
          <button
            type="button"
            disabled={Boolean(busy) || selectedRows.length === 0}
            onClick={exportIndividual}
            className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang xuất từng thẻ" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <FileArchive size={16} />
            )}
            In riêng từng người (ZIP)
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="table-admin min-w-[1080px]">
          <thead>
            <tr>
              <th className="w-10" />
              <th>Nhân viên</th>
              <th>Chức vụ</th>
              <th>Mã</th>
              <th>Kích thước</th>
              <th>Trạng thái</th>
              <th className="w-[420px] text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const checked = selected.includes(row.id);
              return (
                <tr key={row.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelected((prev) =>
                          checked ? prev.filter((id) => id !== row.id) : [...prev, row.id],
                        )
                      }
                      className="h-4 w-4 accent-[var(--brand-primary)]"
                      aria-label={`Chọn ${row.full_name}`}
                    />
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {row.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={brandImageUrl(row.avatar_url ?? "") ?? ""}
                          alt=""
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-muted text-xs font-bold text-ink/60">
                          {row.full_name.charAt(0)}
                        </span>
                      )}
                      <b>
                        <Link
                          href={`/admin/the-nhan-vien/in/${row.id}`}
                          className="hover:text-primary"
                          title="Xem chi tiết thẻ trước khi duyệt"
                        >
                          {row.full_name}
                        </Link>
                      </b>
                    </div>
                  </td>
                  <td>{row.position || "—"}</td>
                  <td>{row.employee_code || "—"}</td>
                  <td className="whitespace-nowrap text-xs text-ink/70">
                    {CARD_SIZES[row.card_size]?.label ?? row.card_size}
                  </td>
                  <td>
                    <span className={`badge ${BADGE[row.status]}`}>
                      {CARD_REQUEST_STATUS_LABELS[row.status]}
                    </span>
                  </td>
                  <td>
                    <div
                      data-tour={row.id === rows[0]?.id ? "admin-card-actions" : undefined}
                      className="flex flex-wrap justify-end gap-1.5"
                    >
                      <Link
                        href={`/admin/the-nhan-vien/in/${row.id}`}
                        className="btn btn-ghost !px-2.5 !py-1.5 !text-xs"
                        title="Xem trước hai mặt thẻ"
                      >
                        <Eye size={14} /> Xem thẻ
                      </Link>
                      <Link
                        href={`/admin/the-nhan-vien/in/${row.id}?edit=1`}
                        className="btn btn-ghost !px-2.5 !py-1.5 !text-xs"
                        title="Sửa thẻ"
                      >
                        <Pencil size={14} /> Sửa
                      </Link>
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => void remove(row)}
                        className="btn btn-ghost !px-2.5 !py-1.5 !text-xs text-red-600 disabled:opacity-60"
                        title="Xoá thẻ"
                      >
                        <Trash2 size={14} /> Xoá
                      </button>
                      {row.status !== "approved" && row.status !== "printed" && (
                        <button
                          type="button"
                          disabled={Boolean(busy)}
                          onClick={() => void mark(row, "approved")}
                          className="btn btn-ghost !px-2.5 !py-1.5 !text-xs"
                          title="Duyệt"
                        >
                          <Check size={14} /> Duyệt
                        </button>
                      )}
                      {row.status !== "printed" && (
                        <button
                          type="button"
                          disabled={Boolean(busy)}
                          onClick={() => void mark(row, "printed")}
                          className="btn btn-ghost !px-2.5 !py-1.5 !text-xs"
                          title="Đã in"
                        >
                          <Printer size={14} /> Đã in
                        </button>
                      )}
                      {row.status !== "rejected" && (
                        <button
                          type="button"
                          disabled={Boolean(busy)}
                          onClick={() => void mark(row, "rejected")}
                          className="btn btn-ghost !px-2.5 !py-1.5 !text-xs text-red-600"
                          title="Từ chối"
                        >
                          <X size={14} /> Từ chối
                        </button>
                      )}
                      {row.status !== "pending" && (
                        <button
                          type="button"
                          disabled={Boolean(busy)}
                          onClick={() => void mark(row, "pending")}
                          className="btn btn-ghost !px-2.5 !py-1.5 !text-xs"
                          title="Đặt lại chờ duyệt"
                        >
                          <RotateCcw size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
