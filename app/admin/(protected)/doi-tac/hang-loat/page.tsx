import { PageHeader, Panel, PanelHead, EmptyState, BackLink, Field } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import { ToastForm } from "@/components/admin/ProfileForms";
import AvatarUploadField from "@/components/admin/AvatarUploadField";
import { getPartnerGroupsAdmin, getPartnersAdmin } from "@/lib/admin/data";
import { savePartnersBulk } from "@/lib/admin/actions";
import { DEFAULT_PARTNER_GROUPS } from "@/lib/content";

export default async function BulkEditPartnersPage({
  searchParams,
}: PageProps<"/admin/doi-tac/hang-loat">) {
  const sp = await searchParams;
  const [result, groupResult] = await Promise.all([
    getPartnersAdmin(),
    getPartnerGroupsAdmin(),
  ]);
  const groups =
    groupResult.ok && groupResult.rows.length
      ? groupResult.rows
      : groupResult.ok
        ? []
        : DEFAULT_PARTNER_GROUPS;

  const nhom = typeof sp.nhom === "string" ? sp.nhom : "";
  const group = groups.some((g) => g.key === nhom) ? nhom : (groups[0]?.key ?? "");
  const activeGroup = groups.find((g) => g.key === group);
  const rows = result.ok ? result.rows.filter((r) => r.group === group) : [];

  return (
    <>
      <PageHeader
        title="Sửa đối tác hàng loạt"
        description="Chỉnh sửa nhiều đối tác trong nhóm rồi bấm Lưu tất cả một lần."
        action={<BackLink href={`/admin/doi-tac?nhom=${group}`}>Danh sách đối tác</BackLink>}
      />

      {!result.ok ? (
        <ErrorState message={result.message} detail={result.detail} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {groups.map((g) => (
              <a
                key={g.key}
                href={`/admin/doi-tac/hang-loat?nhom=${g.key}`}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  group === g.key
                    ? "bg-primary text-white"
                    : "border border-line bg-white text-ink/65 hover:border-primary hover:text-primary"
                }`}
              >
                {g.label}
              </a>
            ))}
          </div>

          <Panel>
            <PanelHead
              title={activeGroup?.label ?? "Đối tác"}
              subtitle={`${rows.length} đối tác — thứ tự không trùng trong cùng nhóm`}
            />
            {rows.length === 0 ? (
              <EmptyState
                title="Chưa có đối tác trong nhóm này"
                description="Thêm đối tác trước rồi quay lại sửa hàng loạt."
              />
            ) : (
              <ToastForm
                action={savePartnersBulk}
                loading="Đang lưu các đối tác..."
                className="space-y-4 p-5"
              >
                <input type="hidden" name="nhom" value={group} />

                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="space-y-4 rounded-2xl border border-line bg-white p-4"
                  >
                    <input type="hidden" name="ids" value={row.id} />
                    <input type="hidden" name={`group_${row.id}`} value={row.group} />

                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold">
                        #{row.sort_order} · {row.name}
                      </p>
                      <a
                        href={`/admin/doi-tac/${row.id}?nhom=${row.group}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Sửa riêng
                      </a>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Tên đối tác" required>
                        <input
                          name={`name_${row.id}`}
                          defaultValue={row.name}
                          required
                          maxLength={200}
                          className="input"
                        />
                      </Field>
                      <Field label="Website">
                        <input
                          name={`website_url_${row.id}`}
                          defaultValue={row.website_url ?? ""}
                          placeholder="https://..."
                          className="input"
                        />
                      </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-[auto,1fr]">
                      <div className="field">
                        <span className="field-label">Logo</span>
                        <AvatarUploadField
                          name={`logo_url_${row.id}`}
                          defaultValue={row.logo_url ?? ""}
                          fallbackText={row.name}
                          folder="partners"
                          cropShape="rect"
                          aspect={1}
                          maxDimension={512}
                          previewClassName="rounded-xl"
                        />
                      </div>
                      <div className="grid content-start gap-4 sm:grid-cols-2">
                        <Field label="Thứ tự" hint="Không trùng trong cùng nhóm">
                          <input
                            type="number"
                            name={`sort_order_${row.id}`}
                            defaultValue={row.sort_order}
                            min={0}
                            step={1}
                            required
                            className="input"
                          />
                        </Field>
                        <label className="mt-6 flex cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            name={`is_active_${row.id}`}
                            defaultChecked={row.is_active}
                            className="h-4 w-4 accent-[var(--brand-primary)]"
                          />
                          <span className="text-sm font-semibold">Hiển thị</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="sticky bottom-3 flex gap-2 rounded-2xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur">
                  <button type="submit" className="btn btn-primary flex-1 py-2.5 text-sm">
                    Lưu tất cả ({rows.length})
                  </button>
                  <a href={`/admin/doi-tac?nhom=${group}`} className="btn btn-ghost py-2.5 text-sm">
                    Huỷ
                  </a>
                </div>
              </ToastForm>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
