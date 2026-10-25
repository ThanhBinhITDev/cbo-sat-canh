import { Field, Toggle } from "@/components/admin/ui";
import { ToastForm } from "@/components/admin/ProfileForms";
import { savePosition } from "@/lib/admin/position-actions";
import type { PositionGroup, PositionWithGroup } from "@/lib/types";

/** Biểu mẫu thêm/sửa chức vụ (chỉ admin). */
export default function PositionForm({
  groups,
  position,
}: {
  groups: PositionGroup[];
  position?: PositionWithGroup | null;
}) {
  const activeGroups = groups.filter((g) => g.is_active || g.id === position?.group_id);

  return (
    <ToastForm
      action={savePosition}
      loading={position ? "Đang lưu chức vụ..." : "Đang thêm chức vụ..."}
      className="space-y-4 p-5"
    >
      {position && <input type="hidden" name="id" value={position.id} />}

      <Field label="Tên chức vụ" required>
        <input
          name="name"
          defaultValue={position?.name ?? ""}
          required
          maxLength={150}
          placeholder="Ví dụ: Trưởng Ban Truyền thông"
          className="input"
        />
      </Field>

      <Field
        label="Mã chức vụ"
        hint="Không dấu, dùng cho kỹ thuật. Để trống sẽ tự sinh từ tên."
      >
        <input
          name="key"
          defaultValue={position?.key ?? ""}
          maxLength={60}
          placeholder="truong-ban-truyen-thong"
          className="input font-mono !text-sm"
        />
      </Field>

      <Field label="Nhóm quyền" required hint="Quyết định vai trò và bộ quyền của tài khoản.">
        <select
          name="group_id"
          defaultValue={position?.group_id ?? activeGroups[0]?.id ?? ""}
          required
          className="select"
        >
          {activeGroups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="Kiểu thẻ"
        hint="Ban điều hành / Trưởng ban có thiết kế thẻ riêng để phân biệt."
      >
        <select
          name="card_style"
          defaultValue={position?.card_style ?? "member"}
          className="select"
        >
          <option value="member">Thành viên</option>
          <option value="executive">Ban điều hành / Trưởng ban</option>
        </select>
      </Field>

      <Field label="Thứ tự hiển thị">
        <input
          type="number"
          name="sort_order"
          defaultValue={position?.sort_order ?? 0}
          className="input"
        />
      </Field>

      <Toggle
        name="is_active"
        label="Đang dùng"
        hint="Chức vụ đang dùng mới hiện khi gán cho tài khoản"
        defaultChecked={position?.is_active ?? true}
      />

      <button type="submit" className="btn btn-primary w-full py-2.5 text-sm">
        {position ? "Lưu thay đổi" : "Thêm chức vụ"}
      </button>
    </ToastForm>
  );
}