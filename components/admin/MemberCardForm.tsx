"use client";

import { useMemo, useState } from "react";
import { IdCard, Loader2, Save } from "lucide-react";
import { Field } from "@/components/admin/ui";
import AvatarPicker from "@/components/admin/AvatarPicker";
import CardCanvas from "@/components/admin/CardCanvas";
import CardExports from "@/components/admin/CardExports";
import { saveMemberCard } from "@/lib/admin/card-actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";
import {
  CARD_SIZE_LABELS,
  CARD_SIZES,
  isCardSize,
  isCardStyle,
  type CardView,
} from "@/lib/card/model";
import type { CardSize, CardStyle, MemberCard, PositionWithGroup, Profile } from "@/lib/types";

export default function MemberCardForm({
  profile,
  card,
  view,
  position,
  positions,
  logoUrl,
}: {
  profile: Pick<Profile, "id" | "full_name" | "email" | "role" | "avatar_url">;
  card: MemberCard | null;
  view: CardView;
  /** Chức vụ hiện tại của tài khoản (nếu đã gán). */
  position?: PositionWithGroup | null;
  /** Danh sách chức vụ để admin chọn thay chức vụ ghi trên thẻ. */
  positions?: PositionWithGroup[];
  logoUrl?: string | null;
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
    }),
    [draft, profile.email, profile.full_name, style, size, view],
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
      await submitWithToast(formData, saveMemberCard, { loading: "Đang lưu thẻ nhân viên..." });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1.05fr,1fr]">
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

        <div className="space-y-5 p-5">
          <AvatarPicker
            profileId={profile.id}
            value={profile.avatar_url}
            fullName={profile.full_name || profile.email}
          />

          <form onSubmit={onSubmit} className="space-y-4">
            <input type="hidden" name="profile_id" value={profile.id} />

            <Field label="Tên hiển thị trên thẻ" hint="Để trống sẽ dùng họ tên trong hồ sơ.">
              <input
                name="display_name"
                value={draft.display_name}
                onChange={update("display_name")}
                maxLength={150}
                className="input"
                placeholder={profile.full_name || "Nguyễn Văn A"}
              />
            </Field>

            <Field
              label="Chức vụ ghi trên thẻ"
              hint={
                position
                  ? `Mặc định theo tài khoản: ${position.name}. Để trống nếu muốn giữ mặc định đó.`
                  : "Tài khoản chưa được gán chức vụ — nhập tay hoặc gán ở trang Tài khoản."
              }
            >
              <input
                name="position"
                value={draft.position}
                onChange={update("position")}
                maxLength={150}
                className="input"
                list={positions?.length ? "card-position-options" : undefined}
                placeholder={position?.name ?? "Chức vụ / vị trí công tác"}
              />
            </Field>
            {positions && positions.length > 0 && (
              <datalist id="card-position-options">
                {positions.map((p) => (
                  <option key={p.id} value={p.name} />
                ))}
              </datalist>
            )}

            <Field label="Mã nhân viên" hint="Để trống sẽ tự sinh từ mã tài khoản.">
              <input
                name="employee_code"
                value={draft.employee_code}
                onChange={update("employee_code")}
                maxLength={30}
                className="input"
                placeholder="CBO-001"
              />
            </Field>

            <Field label="Ngày tham gia">
              <input
                name="joined_on"
                type="date"
                value={draft.joined_on}
                onChange={update("joined_on")}
                className="input"
              />
            </Field>

            <fieldset>
              <legend className="field-label mb-2">Kích thước thẻ</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(CARD_SIZE_LABELS) as CardSize[]).map((s) => (
                  <label
                    key={s}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition ${
                      size === s
                        ? "border-primary bg-primary/5 font-semibold text-primary-dark"
                        : "border-line"
                    }`}
                  >
                    <input
                      type="radio"
                      name="card_size"
                      value={s}
                      checked={size === s}
                      onChange={() => setSize(s)}
                      className="h-4 w-4 accent-[var(--brand-primary)]"
                    />
                    <span>
                      {CARD_SIZE_LABELS[s]}
                      <span className="block text-[11px] font-normal text-ink/50">
                        {CARD_SIZES[s].width} × {CARD_SIZES[s].height} px
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="field-label mb-2">Kiểu thẻ</legend>
              <select
                name="card_style"
                value={style}
                onChange={(e) => setStyle(e.target.value as "auto" | CardStyle)}
                className="select"
              >
                <option value="auto">
                  Tự động theo chức vụ — hiện là{" "}
                  {view.style === "executive" ? "Ban điều hành" : "Thành viên"}
                </option>
                <option value="member">Thành viên — nền sáng</option>
                <option value="executive">
                  Ban điều hành / Trưởng ban — nền đậm, viền vàng
                </option>
              </select>
              <span className="hint">
                {position
                  ? `Tự động lấy theo chức vụ "${position.name}". Chọn 2 mục dưới chỉ khi cần ghi đè cho riêng thẻ này.`
                  : "Tài khoản chưa gán chức vụ nên tự động = Thành viên. Gán chức vụ ở trang Tài khoản để tự đổi kiểu."}
              </span>
            </fieldset>

            <div className="rounded-xl bg-muted px-4 py-3 text-xs text-ink/70">
              Email tài khoản: <b className="text-ink">{profile.email}</b>
              <br />
              Vai trò hiển thị: <b className="text-ink">{view.roleLabel}</b>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="btn btn-primary w-full !py-2.5 text-sm disabled:opacity-60"
            >
              {pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
              {pending ? "Đang lưu..." : "Lưu thẻ nhân viên"}
            </button>
          </form>
        </div>
      </div>

      <div className="grid content-start gap-4">
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="text-base font-bold">Xem trước</h2>
              <p className="text-xs text-ink/80">
                {CARD_SIZE_LABELS[size]} — cập nhật ngay khi bạn sửa thông tin.
              </p>
            </div>
          </div>
          <div className="bg-muted/40 p-5">
            <CardCanvas view={preview} logoUrl={logoUrl} maxWidth={size === "large" ? 300 : 250} />
          </div>
          <div className="border-t border-line px-4 py-4">
            <CardExports views={[preview]} logoUrl={logoUrl} />
          </div>
        </div>

        <p className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
          Thẻ in đúng tỉ lệ thật: 54 × 86 mm (chuẩn) hoặc 72 × 102 mm (lớn). Tệp
          PNG để chia sẻ nội bộ, PDF để in — mỗi thẻ một trang đúng khổ.
        </p>
      </div>
    </div>
  );
}