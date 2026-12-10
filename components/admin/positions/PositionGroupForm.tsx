import { Field, Toggle } from "@/components/admin/ui";
import { ToastForm } from "@/components/admin/ProfileForms";
import { savePositionGroup } from "@/lib/admin/position-actions";
import { PERMISSION_OPTIONS, ROLE_LABELS, type CardTheme, type PositionGroup, type Role } from "@/lib/types";

/** Biểu mẫu thêm/sửa nhóm quyền (chỉ admin). */
export default function PositionGroupForm({
  group,
  themes = [],
}: {
  group?: PositionGroup | null;
  themes?: CardTheme[];
}) {
  const selected = new Set(group?.permissions ?? []);

  return (
    <ToastForm
      action={savePositionGroup}
      loading={group ? "Đang lưu nhóm quyền..." : "Đang thêm nhóm quyền..."}
      className="space-y-4 p-5"
    >
      {group && <input type="hidden" name="id" value={group.id} />}

      <Field label="Tên nhóm quyền" required>
        <input
          name="name"
          defaultValue={group?.name ?? ""}
          required
          maxLength={120}
          placeholder="Ví dụ: Truyền thông & Kỹ thuật"
          className="input"
        />
      </Field>

      <Field label="Mã nhóm" hint="Không dấu. Để trống sẽ tự sinh từ tên.">
        <input
          name="key"
          defaultValue={group?.key ?? ""}
          maxLength={60}
          placeholder="truyen-thong-ky-thuat"
          className="input font-mono !text-sm"
        />
      </Field>

      <Field label="Mô tả">
        <input
          name="description"
          defaultValue={group?.description ?? ""}
          maxLength={400}
          className="input"
        />
      </Field>

      <Field
        label="Vai trò hệ thống"
        required
        hint="Quyết định mức truy cập dữ liệu ở database (RLS)."
      >
        <select name="role" defaultValue={group?.role ?? "collaborator"} className="select">
          {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      </Field>

      {themes.length > 0 && (
        <Field
          label="Nhóm thẻ"
          hint="Màu + logo in trên thẻ của ban này. Quản lý tại Thẻ nhân viên → Nhóm thẻ."
        >
          <select
            name="card_theme_id"
            defaultValue={group?.card_theme_id ?? ""}
            className="select"
          >
            <option value="">— Dùng màu thương hiệu —</option>
            {themes.map((theme) => (
              <option key={theme.id} value={theme.id}>
                {theme.name}
              </option>
            ))}
          </select>
        </Field>
      )}

      <fieldset>
        <legend className="field-label mb-2">Quyền trong hệ thống</legend>
        <div className="grid gap-2">
          {PERMISSION_OPTIONS.map((p) => (
            <label
              key={p.key}
              className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2 text-sm"
            >
              <input
                type="checkbox"
                name="permissions"
                value={p.key}
                defaultChecked={selected.has(p.key)}
                className="h-4 w-4 accent-[var(--brand-primary)]"
              />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Toggle
        name="can_manage_tasks"
        label="Được giao việc & duyệt kết quả"
        hint="Bật cho trưởng ban / điều hành"
        defaultChecked={group?.can_manage_tasks ?? false}
      />

      <Field label="Thứ tự hiển thị">
        <input
          type="number"
          name="sort_order"
          defaultValue={group?.sort_order ?? 0}
          className="input"
        />
      </Field>

      <Toggle
        name="is_active"
        label="Đang dùng"
        defaultChecked={group?.is_active ?? true}
      />

      <button type="submit" className="btn btn-primary w-full py-2.5 text-sm">
        {group ? "Lưu thay đổi" : "Thêm nhóm quyền"}
      </button>
    </ToastForm>
  );
}