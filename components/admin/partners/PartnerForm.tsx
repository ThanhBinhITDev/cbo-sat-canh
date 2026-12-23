import { Field } from "@/components/admin/ui";
import { ToastForm } from "@/components/admin/ProfileForms";
import AvatarUploadField from "@/components/admin/AvatarUploadField";
import { savePartner } from "@/lib/admin/actions";
import type { Partner, PartnerGroup } from "@/lib/types";

export default function PartnerForm({
  partner,
  groups,
  defaultGroup,
  defaultSortOrder,
  cancelHref,
}: {
  partner?: Partner;
  groups: PartnerGroup[];
  defaultGroup: string;
  defaultSortOrder: number;
  cancelHref: string;
}) {
  return (
    <ToastForm action={savePartner} loading="Đang lưu đối tác..." className="space-y-4 p-5">
      {partner && <input type="hidden" name="id" value={partner.id} />}

      <Field label="Tên đối tác" required>
        <input
          name="name"
          defaultValue={partner?.name ?? ""}
          required
          maxLength={200}
          className="input"
        />
      </Field>

      <Field label="Nhóm" hint="Chuyển nhóm tại đây rồi bấm Lưu để đổi nhóm logo">
        <select name="group" defaultValue={partner?.group ?? defaultGroup} className="select">
          {groups.map((g) => (
            <option key={g.key} value={g.key}>
              {g.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="field">
        <span className="field-label">Logo</span>
        <AvatarUploadField
          name="logo_url"
          defaultValue={partner?.logo_url ?? ""}
          fallbackText={partner?.name ?? ""}
          folder="partners"
          cropShape="rect"
          aspect={1}
          maxDimension={512}
          previewClassName="rounded-xl"
        />
        <span className="hint">
          Chọn ảnh PNG/SVG nền trong suốt rồi cắt khung vuông 1:1, hoặc dán URL logo.
        </span>
      </div>

      <Field label="Website">
        <input
          name="website_url"
          defaultValue={partner?.website_url ?? ""}
          placeholder="https://..."
          className="input"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Thứ tự" hint="Không trùng trong cùng nhóm">
          <input
            type="number"
            name="sort_order"
            defaultValue={partner?.sort_order ?? defaultSortOrder}
            min={0}
            step={1}
            required
            className="input"
          />
        </Field>
        <label className="mt-6 flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={partner?.is_active ?? true}
            className="h-4 w-4 accent-[var(--brand-primary)]"
          />
          <span className="text-sm font-semibold">Hiển thị</span>
        </label>
      </div>

      <div className="flex gap-2 pt-1">
        <button type="submit" className="btn btn-primary flex-1 py-2.5 text-sm">
          Lưu
        </button>
        <a href={cancelHref} className="btn btn-ghost py-2.5 text-sm">
          Huỷ
        </a>
      </div>
    </ToastForm>
  );
}
