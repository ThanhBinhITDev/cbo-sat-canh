import { notFound } from "next/navigation";
import AccountEditForm from "@/components/admin/AccountEditForm";
import { ErrorState } from "@/components/admin/States";
import { BackLink, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { IdCard, UserCog } from "lucide-react";
import { getProfileAdmin } from "@/lib/admin/data";
import { getPositions } from "@/lib/admin/positions";
import { updateAccountPosition } from "@/lib/admin/position-actions";
import { ToastForm } from "@/components/admin/ProfileForms";
import { Field } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";

export default async function AccountEditPage({
  params,
}: PageProps<"/admin/tai-khoan/[id]">) {
  await requireRole(["admin"]);
  const { id } = await params;

  const [result, positionsRes] = await Promise.all([getProfileAdmin(id), getPositions()]);
  const positions = positionsRes.ok ? positionsRes.rows.filter((p) => p.is_active) : [];

  return (
    <>
      <PageHeader
        title="Sửa tài khoản"
        description="Họ tên, tên đăng nhập, email, mật khẩu và ảnh đại diện."
        action={<BackLink href="/admin/tai-khoan">Về danh sách</BackLink>}
      />

      {!result.ok ? (
        <ErrorState message={result.message} detail={result.detail} />
      ) : !result.value ? (
        notFound()
      ) : (
        <div className="max-w-xl">
          <Panel>
            <PanelHead
              title={result.value.full_name || result.value.email}
              subtitle={result.value.email}
              action={<UserCog size={18} className="text-primary" />}
            />
            <div className="p-5">
              <AccountEditForm profile={result.value} />
            </div>
          </Panel>

          <Panel className="mt-5">
            <PanelHead
              title="Chức vụ & quyền"
              subtitle="Chức vụ quyết định nhóm quyền và kiểu thẻ nhân viên."
              action={<IdCard size={18} className="text-primary" />}
            />
            <ToastForm
              action={updateAccountPosition}
              loading="Đang cập nhật chức vụ..."
              className="space-y-4 p-5"
            >
              <input type="hidden" name="profile_id" value={result.value.id} />
              <Field
                label="Chức vụ"
                hint="Gán chức vụ sẽ tự cập nhật vai trò hệ thống và cờ quản lý nhiệm vụ theo nhóm quyền."
              >
                <select
                  name="position_id"
                  defaultValue={result.value.position_id ?? ""}
                  className="select"
                >
                  <option value="">— Chưa gán —</option>
                  {positions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.position_groups?.name ?? "—"}
                    </option>
                  ))}
                </select>
              </Field>
              <button type="submit" className="btn btn-primary w-full py-2.5 text-sm">
                Lưu chức vụ
              </button>
            </ToastForm>
          </Panel>
        </div>
      )}
    </>
  );
}
