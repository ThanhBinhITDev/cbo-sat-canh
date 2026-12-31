import { notFound } from "next/navigation";
import { PageHeader, Panel, PanelHead, BackLink, Field } from "@/components/admin/ui";
import { ToastForm } from "@/components/admin/ProfileForms";
import { getPartnerGroupsAdmin } from "@/lib/admin/data";
import { DEFAULT_PARTNER_GROUPS } from "@/lib/content";
import { savePartnerGroup } from "@/lib/admin/actions";

export default async function PartnerGroupPage({
  params,
  searchParams,
}: PageProps<"/admin/doi-tac/nhom/[key]">) {
  const { key } = await params;
  const sp = await searchParams;
  const groupResult = await getPartnerGroupsAdmin();
  const groups =
    groupResult.ok && groupResult.rows.length
      ? groupResult.rows
      : groupResult.ok
        ? []
        : DEFAULT_PARTNER_GROUPS;

  const isNew = key === "moi";
  const group = isNew ? undefined : groups.find((g) => g.key === key);
  if (!isNew && !group) notFound();

  const nhom = typeof sp.nhom === "string" && sp.nhom ? sp.nhom : (group?.key ?? groups[0]?.key ?? "");
  const backHref = `/admin/doi-tac?nhom=${nhom}`;

  return (
    <>
      <PageHeader
        title={group ? "Sửa nhóm đối tác" : "Thêm nhóm đối tác"}
        description="Tên hiển thị ở tab; tiêu đề hiển thị ở trang khách."
        action={<BackLink href={backHref}>Danh sách đối tác</BackLink>}
      />
      <div className="max-w-2xl">
        <Panel>
          <PanelHead title={group ? group.label : "Nhóm đối tác mới"} />
          <ToastForm action={savePartnerGroup} loading="Đang lưu nhóm đối tác..." className="space-y-4 p-5">
            {group && <input type="hidden" name="original" value={group.key} />}

            <Field label="Tên nhóm" required hint="Hiển thị trên tab trong trang quản trị">
              <input
                name="label"
                defaultValue={group?.label ?? ""}
                required
                maxLength={100}
                className="input"
              />
            </Field>

            <Field
              label="Tiêu đề trang khách"
              required
              hint="Dòng tiêu đề phía trên lưới logo ở trang chủ"
            >
              <input
                name="title"
                defaultValue={group?.title ?? ""}
                required
                maxLength={200}
                className="input"
              />
            </Field>

            <Field
              label="Dòng phụ (tuỳ chọn)"
              hint="Viên nhỏ bên cạnh tiêu đề, ví dụ: Nền tảng thành công của Tổ chức dựa vào cộng đồng CBO Sát Cánh"
            >
              <input
                name="subtitle"
                defaultValue={group?.subtitle ?? ""}
                maxLength={200}
                className="input"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Thứ tự">
                <input
                  type="number"
                  name="sort_order"
                  defaultValue={group?.sort_order ?? groups.length + 1}
                  min={0}
                  className="input"
                />
              </Field>
              <label className="mt-6 flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={group?.is_active ?? true}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                <span className="text-sm font-semibold">Hiển thị trang khách</span>
              </label>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn btn-primary flex-1 py-2.5 text-sm">
                Lưu
              </button>
              <a href={backHref} className="btn btn-ghost py-2.5 text-sm">
                Huỷ
              </a>
            </div>
          </ToastForm>
        </Panel>
      </div>
    </>
  );
}
