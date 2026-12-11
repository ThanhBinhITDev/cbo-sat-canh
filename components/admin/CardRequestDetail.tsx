"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Check,
  Loader2,
  Pencil,
  Printer,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { Field } from "@/components/admin/ui";
import CardCanvas from "@/components/admin/CardCanvas";
import CardAvatarDropzone from "@/components/public/CardAvatarDropzone";
import CardBackCanvas from "@/components/public/CardBackCanvas";
import {
  deleteCardRequest,
  updateCardRequestDetails,
  updateCardRequestStatus,
} from "@/lib/admin/card-request-actions";
import {
  CARD_MOTIFS,
  CARD_MOTIF_KEYS,
  CARD_PALETTES,
  CARD_PALETTE_KEYS,
  type CardLogoOption,
} from "@/lib/card/config";
import { CARD_SIZE_LABELS, CARD_STYLE_LABELS, type CardView } from "@/lib/card/model";
import { cardRequestToView } from "@/lib/card/request-view";
import MotifSwatch from "@/components/card/MotifSwatch";
import { MAX_CARD_AVATAR_BYTES } from "@/lib/card/request-utils";
import type { CardBackInfo } from "@/lib/card/render";
import { confirmDialog } from "@/lib/swal";
import {
  CARD_REQUEST_STATUS_LABELS,
  type CardMotif,
  type CardPaletteKey,
  type CardRequest,
  type CardRequestStatus,
  type CardSize,
  type CardStyle,
} from "@/lib/types";

type Props = {
  row: CardRequest;
  logoOptions: CardLogoOption[];
  backInfo: CardBackInfo;
  startEditing?: boolean;
};

export default function CardRequestDetail({
  row,
  logoOptions,
  backInfo,
  startEditing = false,
}: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(startEditing);
  const [busy, setBusy] = useState<string | null>(null);
  const [fullName, setFullName] = useState(row.full_name);
  const [position, setPosition] = useState(row.position ?? "");
  const [employeeCode, setEmployeeCode] = useState(row.employee_code ?? "");
  const [logoKey, setLogoKey] = useState(row.logo_key);
  const [cardStyle, setCardStyle] = useState<CardStyle>(row.card_style);
  const [cardSize, setCardSize] = useState<CardSize>(row.card_size);
  const [paletteKey, setPaletteKey] = useState<CardPaletteKey>(row.palette_key);
  const [motif, setMotif] = useState<CardMotif>(row.motif ?? "circles");
  const [reviewNote, setReviewNote] = useState(row.review_note ?? "");
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);

  const view = useMemo<CardView>(() => {
    const base = cardRequestToView(row, logoOptions);
    const palette = CARD_PALETTES[paletteKey] ?? CARD_PALETTES.cbo;
    return {
      ...base,
      fullName: fullName || base.fullName,
      position: position || base.position,
      employeeCode: employeeCode || base.employeeCode,
      avatarUrl: avatarDataUrl ?? base.avatarUrl,
      style: cardStyle,
      size: cardSize,
      motif,
      logoUrl:
        logoOptions.find((option) => option.key === logoKey)?.url ?? base.logoUrl ?? null,
      theme: {
        primary: palette.primary,
        dark: palette.dark,
        accent: palette.accent,
        logoUrl: null,
      },
    };
  }, [
    avatarDataUrl,
    cardSize,
    cardStyle,
    employeeCode,
    fullName,
    logoKey,
    logoOptions,
    paletteKey,
    motif,
    position,
    row,
  ]);

  const back = useMemo<CardBackInfo>(
    () => ({ ...backInfo, logoUrl: view.logoUrl ?? null }),
    [backInfo, view.logoUrl],
  );

  const mark = async (status: CardRequestStatus) => {
    if (busy) return;
    const formData = new FormData();
    formData.set("id", row.id);
    formData.set("status", status);
    setBusy(status);
    try {
      const result = await updateCardRequestStatus(formData);
      if (!result.ok) throw new Error(result.message || "Không cập nhật được trạng thái.");
      toast.success(`Đã đánh dấu: ${CARD_REQUEST_STATUS_LABELS[status]}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không cập nhật được trạng thái.");
    } finally {
      setBusy(null);
    }
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const formData = new FormData(event.currentTarget);
    formData.set("id", row.id);
    formData.set("fullName", fullName);
    formData.set("position", position);
    formData.set("employeeCode", employeeCode);
    formData.set("logoKey", logoKey);
    formData.set("cardStyle", cardStyle);
    formData.set("cardSize", cardSize);
    formData.set("paletteKey", paletteKey);
    formData.set("motif", motif);
    formData.set("reviewNote", reviewNote);
    formData.set("avatarDataUrl", avatarDataUrl ?? "");
    setBusy("save");
    try {
      const result = await updateCardRequestDetails(formData);
      if (!result.ok) throw new Error(result.message || "Không lưu được thẻ.");
      toast.success(result.message || "Đã cập nhật thẻ.");
      setEditing(false);
      setAvatarDataUrl(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không lưu được thẻ.");
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (busy) return;
    const ok = await confirmDialog({
      title: "Xoá yêu cầu thẻ",
      text: `Xoá thẻ của ${row.full_name}? Thao tác này không thể hoàn tác.`,
      confirmButtonText: "Xoá thẻ",
    });
    if (!ok) return;

    const formData = new FormData();
    formData.set("id", row.id);
    setBusy("delete");
    try {
      const result = await deleteCardRequest(formData);
      if (!result.ok) throw new Error(result.message || "Không xoá được thẻ.");
      toast.success(result.message || "Đã xoá thẻ.");
      router.push("/admin/the-nhan-vien/in");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không xoá được thẻ.");
      setBusy(null);
    }
  };

  const pickAvatar = (file: File) => {
    if (file.size > MAX_CARD_AVATAR_BYTES) {
      toast.error("Ảnh đại diện không được lớn hơn 10MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarDataUrl(String(reader.result));
    reader.onerror = () => toast.error("Không đọc được ảnh. Vui lòng thử lại.");
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid gap-5">
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="text-lg font-extrabold">Xem trước thẻ đầy đủ</h2>
            <p className="mt-1 text-sm text-ink/65">
              Kiểm tra cả hai mặt trước khi duyệt. Bản xem trước đổi ngay khi bạn chỉnh sửa.
            </p>
          </div>
          <span className={`badge ${row.status === "pending" ? "badge-yellow" : "badge-green"}`}>
            {CARD_REQUEST_STATUS_LABELS[row.status]}
          </span>
        </div>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-ink/55">
              Mặt trước
            </p>
            <CardCanvas view={view} logoUrl={view.logoUrl} maxWidth={340} />
          </div>
          <div>
            <p className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-ink/55">
              Mặt sau
            </p>
            <CardBackCanvas view={view} info={back} maxWidth={340} />
          </div>
        </div>
      </section>

      <section className="card flex flex-wrap items-center gap-2 p-4">
        <span className="mr-auto text-sm font-semibold">Duyệt yêu cầu này</span>
        {row.status !== "approved" && row.status !== "printed" && (
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void mark("approved")}
            className="btn btn-primary !py-2 !text-sm disabled:opacity-60"
          >
            {busy === "approved" ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
            Duyệt
          </button>
        )}
        {row.status !== "printed" && (
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void mark("printed")}
            className="btn btn-ghost !py-2 !text-sm disabled:opacity-60"
          >
            {busy === "printed" ? <Loader2 size={15} className="animate-spin" /> : <Printer size={15} />}
            Đã in
          </button>
        )}
        {row.status !== "rejected" && (
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void mark("rejected")}
            className="btn btn-ghost !py-2 !text-sm text-red-600 disabled:opacity-60"
          >
            {busy === "rejected" ? <Loader2 size={15} className="animate-spin" /> : <X size={15} />}
            Từ chối
          </button>
        )}
        {row.status !== "pending" && (
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void mark("pending")}
            className="btn btn-ghost !py-2 !text-sm disabled:opacity-60"
          >
            {busy === "pending" ? <Loader2 size={15} className="animate-spin" /> : <RotateCcw size={15} />}
            Chờ duyệt lại
          </button>
        )}
      </section>

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="text-lg font-extrabold">Chỉnh sửa thẻ</h2>
            <p className="mt-1 text-sm text-ink/65">
              Admin được sửa và xoá thẻ ở mọi trạng thái, kể cả sau khi đã duyệt hoặc đã in.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing((value) => !value);
                setAvatarDataUrl(null);
              }}
              className="btn btn-ghost !py-2 !text-sm"
            >
              <Pencil size={15} /> {editing ? "Đóng chỉnh sửa" : "Chỉnh sửa"}
            </button>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => void remove()}
              className="btn btn-ghost !py-2 !text-sm text-red-600 disabled:opacity-60"
            >
              {busy === "delete" ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              Xoá thẻ
            </button>
          </div>
        </div>

        {editing && (
          <form onSubmit={(event) => void save(event)} className="mt-5 grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Họ và tên" required>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input"
                  maxLength={150}
                  required
                />
              </Field>
              <Field label="Chức vụ">
                <input
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="input"
                  maxLength={150}
                />
              </Field>
              <Field label="Mã nhân viên">
                <input
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value)}
                  className="input"
                  maxLength={30}
                />
              </Field>
              <Field label="Ghi chú duyệt">
                <input
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  className="input"
                  maxLength={500}
                  placeholder="Ghi chú nội bộ"
                />
              </Field>
              <Field label="Logo">
                <select
                  value={logoKey}
                  onChange={(e) => setLogoKey(e.target.value)}
                  className="select"
                >
                  {logoOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Kiểu thẻ">
                <select
                  value={cardStyle}
                  onChange={(e) => setCardStyle(e.target.value as CardStyle)}
                  className="select"
                >
                  {(Object.keys(CARD_STYLE_LABELS) as CardStyle[]).map((value) => (
                    <option key={value} value={value}>
                      {CARD_STYLE_LABELS[value]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Kích thước in">
                <select
                  value={cardSize}
                  onChange={(e) => setCardSize(e.target.value as CardSize)}
                  className="select"
                >
                  {(Object.keys(CARD_SIZE_LABELS) as CardSize[]).map((value) => (
                    <option key={value} value={value}>
                      {CARD_SIZE_LABELS[value]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Bảng màu">
                <select
                  value={paletteKey}
                  onChange={(e) => setPaletteKey(e.target.value as CardPaletteKey)}
                  className="select"
                >
                  {CARD_PALETTE_KEYS.map((value) => (
                    <option key={value} value={value}>
                      {CARD_PALETTES[value].label}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="field sm:col-span-2">
                <span className="field-label">Trang trí nền</span>
                <div className="grid grid-cols-4 gap-2">
                  {CARD_MOTIF_KEYS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setMotif(value)}
                      aria-pressed={motif === value}
                      title={CARD_MOTIFS[value].label}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-1 transition ${
                        motif === value
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-line hover:border-primary"
                      }`}
                    >
                      <MotifSwatch motif={value} color={CARD_PALETTES[paletteKey]?.dark ?? "#1C4592"} />
                      <span className="truncate text-[9px] font-semibold text-ink/70">
                        {CARD_MOTIFS[value].label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <span className="field-label">Ảnh đại diện</span>
                <CardAvatarDropzone
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  maxBytes={MAX_CARD_AVATAR_BYTES}
                  value={avatarDataUrl ?? row.avatar_url}
                  onFile={pickAvatar}
                />
                <span className="hint">Để trống nếu muốn giữ ảnh cũ. Tối đa 10MB.</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={Boolean(busy)}
                className="btn btn-primary !py-2.5 text-sm disabled:opacity-60"
              >
                {busy === "save" ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                Lưu thay đổi
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
