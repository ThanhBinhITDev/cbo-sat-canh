"use client";

import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Sparkles, X } from "lucide-react";
import { Field } from "@/components/admin/ui";
import CardCanvas from "@/components/admin/CardCanvas";
import CardExports from "@/components/admin/CardExports";
import { brandImageUrl } from "@/lib/brand";
import {
  CARD_SIZE_LABELS,
  CARD_SIZES,
  CARD_STYLE_LABELS,
  type CardView,
} from "@/lib/card/model";
import type { CardSize, CardStyle } from "@/lib/types";

const PALETTES = [
  { label: "Xanh CBO", primary: "#279CD7", dark: "#1C4592", accent: "#FFB020" },
  { label: "Xanh lá", primary: "#2F9E6E", dark: "#155E45", accent: "#F2B84B" },
  { label: "Đỏ nâu", primary: "#C05746", dark: "#7A2E2E", accent: "#F0C36D" },
  { label: "Tím than", primary: "#7C6BD6", dark: "#352A73", accent: "#F4B860" },
] as const;

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

type Draft = {
  fullName: string;
  position: string;
  employeeCode: string;
  email: string;
  joinedOn: string;
  avatarUrl: string;
  logoUrl: string;
};

export default function PublicCardBuilder({
  logoUrl,
}: {
  logoUrl?: string | null;
}) {
  const [draft, setDraft] = useState<Draft>({
    fullName: "",
    position: "",
    employeeCode: "",
    email: "",
    joinedOn: "",
    avatarUrl: "",
    logoUrl: "",
  });
  const [avatarFileUrl, setAvatarFileUrl] = useState<string | null>(null);
  const [style, setStyle] = useState<CardStyle>("member");
  const [size, setSize] = useState<CardSize>("standard");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [readingFile, setReadingFile] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const update =
    (key: keyof Draft) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setDraft((prev) => ({ ...prev, [key]: e.target.value }));

  const onAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn tệp hình ảnh.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Ảnh đại diện không được lớn hơn 5MB.");
      e.target.value = "";
      return;
    }

    setReadingFile(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Không đọc được ảnh."));
        reader.readAsDataURL(file);
      });
      setAvatarFileUrl(dataUrl);
      setDraft((prev) => ({ ...prev, avatarUrl: "" }));
      toast.success("Đã thêm ảnh đại diện.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không đọc được ảnh.");
    } finally {
      setReadingFile(false);
      e.target.value = "";
    }
  };

  const palette = PALETTES[paletteIndex];
  const preview = useMemo<CardView>(
    () => ({
      profileId: "public",
      fullName: draft.fullName.trim() || "Nguyễn Văn A",
      position: draft.position.trim() || "Thành viên",
      employeeCode: draft.employeeCode.trim() || "CB0001",
      email: draft.email.trim(),
      joinedOn: draft.joinedOn || null,
      roleLabel: "Thành viên",
      avatarUrl: avatarFileUrl || brandImageUrl(draft.avatarUrl),
      style,
      size,
      theme: {
        primary: palette.primary,
        dark: palette.dark,
        accent: palette.accent,
        logoUrl: null,
      },
      logoUrl: brandImageUrl(draft.logoUrl),
    }),
    [avatarFileUrl, draft, palette, size, style],
  );

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    exportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast.success("Thẻ đã sẵn sàng để xuất PNG hoặc PDF.");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form onSubmit={onSubmit} className="card grid gap-5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="text-lg font-extrabold">Thông tin trên thẻ</h2>
            <p className="mt-1 text-sm text-ink/65">
              Thay đổi nội dung — bản xem trước cập nhật ngay lập tức.
            </p>
          </div>
          <Sparkles size={20} className="shrink-0 text-primary" aria-hidden />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Họ và tên" required>
            <input
              value={draft.fullName}
              onChange={update("fullName")}
              className="input"
              placeholder="Nguyễn Văn A"
              maxLength={150}
              required
            />
          </Field>
          <Field label="Chức vụ">
            <input
              value={draft.position}
              onChange={update("position")}
              className="input"
              placeholder="Nhân viên cộng đồng"
              maxLength={150}
            />
          </Field>
          <Field label="Mã nhân viên">
            <input
              value={draft.employeeCode}
              onChange={update("employeeCode")}
              className="input"
              placeholder="CB0001"
              maxLength={30}
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              value={draft.email}
              onChange={update("email")}
              className="input"
              placeholder="ten@example.org"
              maxLength={150}
            />
          </Field>
          <Field label="Ngày tham gia">
            <input
              type="date"
              value={draft.joinedOn}
              onChange={update("joinedOn")}
              className="input"
            />
          </Field>
          <Field label="Ảnh đại diện (URL)">
            <input
              value={draft.avatarUrl}
              onChange={(e) => {
                setAvatarFileUrl(null);
                update("avatarUrl")(e);
              }}
              className="input"
              placeholder="https://.../anh-dai-dien.jpg"
            />
          </Field>
        </div>

        <div className="grid gap-3 rounded-xl border border-line p-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            <ImagePlus size={17} className="text-primary" aria-hidden /> Hoặc tải ảnh từ máy
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="btn btn-ghost !py-2.5 !text-sm cursor-pointer">
              {readingFile ? (
                <Loader2 size={16} className="animate-spin" aria-hidden />
              ) : (
                <ImagePlus size={16} aria-hidden />
              )}
              Chọn ảnh...
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => void onAvatarFile(e)}
                className="sr-only"
                disabled={readingFile}
              />
            </label>
            {avatarFileUrl && (
              <button
                type="button"
                onClick={() => setAvatarFileUrl(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/60 transition hover:text-primary"
              >
                <X size={14} aria-hidden /> Bỏ ảnh đã chọn
              </button>
            )}
            <span className="text-xs text-ink/55">PNG, JPG, WEBP hoặc GIF, tối đa 5MB.</span>
          </div>
        </div>

        <Field label="Logo riêng (URL, không bắt buộc)">
          <input
            value={draft.logoUrl}
            onChange={update("logoUrl")}
            className="input"
            placeholder="Để trống để dùng logo CBO Sát Cánh"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kiểu thẻ">
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as CardStyle)}
              className="select"
            >
              {(Object.keys(CARD_STYLE_LABELS) as CardStyle[]).map((value) => (
                <option key={value} value={value}>
                  {CARD_STYLE_LABELS[value]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Kích thước">
            <select
              value={size}
              onChange={(e) => setSize(e.target.value as CardSize)}
              className="select"
            >
              {(Object.keys(CARD_SIZES) as CardSize[]).map((value) => (
                <option key={value} value={value}>
                  {CARD_SIZE_LABELS[value]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">Bảng màu</p>
          <div className="flex flex-wrap gap-2">
            {PALETTES.map((item, index) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setPaletteIndex(index)}
                aria-pressed={paletteIndex === index}
                className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition ${
                  paletteIndex === index
                    ? "border-primary text-primary"
                    : "border-line text-ink/65 hover:border-primary"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full ring-2 ring-white"
                  style={{ background: item.dark }}
                  aria-hidden
                />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-primary !py-3 justify-self-start">
          Xem trước &amp; xuất thẻ
        </button>
      </form>

      <div ref={exportRef} className="grid gap-4 self-start lg:sticky lg:top-24">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="text-sm font-bold text-primary">Xem trước thẻ</p>
            <p className="text-xs text-ink/55">{CARD_SIZE_LABELS[size]}</p>
          </div>
          <div className="bg-muted/40 p-5">
            <CardCanvas
              view={preview}
              logoUrl={logoUrl}
              maxWidth={size === "large" ? 300 : 250}
            />
          </div>
          <div className="border-t border-line px-4 py-4">
            <CardExports views={[preview]} logoUrl={logoUrl} />
          </div>
        </div>
        <p className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
          Thẻ in đúng tỉ lệ thật: 54 × 86 mm hoặc 72 × 102 mm. PNG để chia sẻ,
          PDF để in. Thông tin chỉ xử lý trên trình duyệt và không được lưu lại.
        </p>
      </div>
    </div>
  );
}
