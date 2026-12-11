"use client";

import { useMemo, useState } from "react";
import { IdCard, Loader2, Save } from "lucide-react";
import { Field } from "@/components/admin/ui";
import CardCanvas from "@/components/admin/CardCanvas";
import AvatarPicker from "@/components/admin/AvatarPicker";
import CardExports from "@/components/admin/CardExports";
import CardLogoPicker from "@/components/admin/CardLogoPicker";
import MotifSwatch from "@/components/card/MotifSwatch";
import { saveMemberCard } from "@/lib/admin/card-actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";
import {
  CARD_MOTIF_KEYS,
  CARD_MOTIFS,
} from "@/lib/card/config";
import {
  CARD_SIZE_LABELS,
  CARD_SIZES,
  isCardMotif,
  isCardSize,
  isCardStyle,
  type CardView,
} from "@/lib/card/model";
import type { CardMotif, CardSize, CardStyle, MemberCard, PositionWithGroup, Profile } from "@/lib/types";

export default function MemberCardForm({
  profile,
  card,
  view,
  position,
  positions,
  logoUrl,
  canEditLogo = false,
}: {
  profile: Pick<Profile, "id" | "full_name" | "email" | "role" | "avatar_url">;
  card: MemberCard | null;
  view: CardView;
  position?: PositionWithGroup | null;
  positions?: PositionWithGroup[];
  logoUrl?: string | null;
  canEditLogo?: boolean;
}) {
  const [draft, setDraft] = useState({
    display_name: card?.display_name ?? "",
    position: card?.position ?? "",
    employee_code: card?.employee_code ?? "",
    joined_on: card?.joined_on ?? "",
  });
  const [size, setSize] = useState<CardSize>(
    isCardSize(card?.card_size) ? card.card_size : "standard",
  );
  const [style, setStyle] = useState<"auto" | CardStyle>(
    card?.card_style && (card.card_style === "auto" || isCardStyle(card.card_style))
      ? card.card_style
      : "auto",
  );
  const cardLogoInit = card?.logo_url?.trim() || null;
  const [cardLogoUrl, setCardLogoUrl] = useState<string | null>(cardLogoInit);
  const [motif, setMotif] = useState<CardMotif>(
    isCardMotif(card?.motif) ? card.motif : "circles",
  );
  const [pending, setPending] = useState(false);

  const preview: CardView = useMemo(
    () => ({
      ...view,
      fullName: draft.display_name.trim() || profile.full_name || profile.email,
      position: draft.position.trim() || view.position,
      employeeCode: draft.employee_code.trim() || view.employeeCode,
      joinedOn: draft.joined_on || null,
      style: style === "auto" ? view.style : style,
      size,
      motif,
      logoUrl: canEditLogo
        ? cardLogoUrl ?? view.logoUrl ?? null
        : view.logoUrl ?? cardLogoUrl ?? null,
    }),
    [canEditLogo, cardLogoUrl, draft.display_name, draft.position, draft.employee_code, draft.joined_on, profile.email, profile.full_name, size, style, motif, view],
  );

  const update =
    (key: keyof typeof draft) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setDraft((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    try {
      const formData = new FormData();
      formData.set("profile_id", profile.id);
      for (const [key, value] of Object.entries(draft)) formData.set(key, value);
      formData.set("card_size", size);
      formData.set("card_style", style);
      formData.set("motif", motif);
      if (canEditLogo) {
        if (cardLogoUrl) formData.set("logo_url", cardLogoUrl);
        else formData.set("logo_url", "");
      }
      await submitWithToast(formData, saveMemberCard, { loading: "Đang lưu thẻ nhân viên..." });
    } finally {
      setPending(false);
    }
  };

  const styleOptions: { value: "auto" | CardStyle; label: string }[] = [
    { value: "auto", label: "Tự động theo chức vụ" },
    { value: "executive", label: "Điều hành" },
    { value: "member", label: "Thành viên" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-bold">Thông tin trên thẻ</h2>
            <p className="text-xs text-ink/80">
              Ảnh đại diện lấy từ hồ sơ — đổi ảnh ở đây sẽ đổi luôn ảnh hồ sơ.
            </p>
          </div>
          <IdCard size={18} className="shrink-0 text-primary" />
        </div>
        <div className="p-5">
          <AvatarPicker
            profileId={profile.id}
            value={profile.avatar_url}
            fullName={profile.full_name || profile.email}
          />
        </div>
      </div>

      <form onSubmit={onSubmit} className="grid gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tên in trên thẻ">
            <input value={draft.display_name} onChange={update("display_name")} className="input" placeholder={profile.full_name || profile.email} />
          </Field>
          <Field label="Chức vụ in trên thẻ">
            <input
              value={draft.position}
              onChange={update("position")}
              className="input"
              list={positions?.length ? "card-position-options" : undefined}
              placeholder={position?.name || "Thành viên"}
            />
            {positions && positions.length > 0 && (
              <datalist id="card-position-options">
                {positions.map((p) => (
                  <option key={p.id} value={p.name} />
                ))}
              </datalist>
            )}
          </Field>
          <Field label="Mã nhân viên">
            <input value={draft.employee_code} onChange={update("employee_code")} className="input" placeholder="CBXXXX" />
          </Field>
          <Field label="Ngày vào">
            <input type="date" value={draft.joined_on} onChange={update("joined_on")} className="input" />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kiểu thẻ">
            <select value={style} onChange={(e) => setStyle(e.target.value as "auto" | CardStyle)} className="select">
              {styleOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Kích thước">
            <select value={size} onChange={(e) => setSize(e.target.value as CardSize)} className="select">
              {(Object.keys(CARD_SIZES) as CardSize[]).map((s) => (
                <option key={s} value={s}>
                  {CARD_SIZE_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="field">
          <span className="field-label">Trang trí nền</span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {CARD_MOTIF_KEYS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMotif(m)}
                aria-pressed={motif === m}
                title={CARD_MOTIFS[m].label}
                className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 transition ${
                  motif === m
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-line hover:border-primary"
                }`}
              >
                <MotifSwatch motif={m} color={preview.theme?.dark ?? "#1C4592"} />
                <span className="truncate text-[10px] font-semibold text-ink/70">
                  {CARD_MOTIFS[m].label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {canEditLogo && (
          <div className="rounded-xl border border-line p-4">
            <CardLogoPicker name="logo_url_picker" value={cardLogoUrl} onChange={(v) => setCardLogoUrl(v)} label="Logo riêng cho thẻ này (ưu tiên hơn logo nhóm thẻ)" />
            <p className="mt-2 text-xs text-secondary">Để trống sẽ dùng logo của nhóm thẻ hoặc logo hệ thống.</p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={pending} className="btn-primary flex items-center gap-2">
            {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Lưu thông tin thẻ
          </button>
          <span className="text-xs text-secondary">Ảnh đại diện sửa trong Hồ sơ / Hệ thống.</span>
        </div>
      </form>

      <div className="grid gap-4 self-start">
        <div className="overflow-hidden rounded-2xl border border-line shadow-sm">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <IdCard size={18} className="text-primary" />
              <p className="text-sm font-semibold text-primary">Xem trước</p>
            </div>
            <p className="text-xs text-secondary">
              {CARD_SIZE_LABELS[size]} — cập nhật ngay khi bạn sửa thông tin.
            </p>
          </div>
          <div className="bg-muted/40 p-5">
            <CardCanvas view={preview} logoUrl={logoUrl} maxWidth={size === "large" ? 300 : 250} />
          </div>
          <div className="border-t border-line px-4 py-4">
            <CardExports views={[preview]} logoUrl={logoUrl} />
          </div>
        </div>

        <p className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
          Thẻ in đúng tỉ lệ thật: 54 × 86 mm (chuẩn) hoặc 72 × 102 mm (lớn). Tệp PNG để chia sẻ nội bộ, PDF để in — mỗi thẻ một trang đúng khổ.
        </p>
      </div>
    </div>
  );
}
