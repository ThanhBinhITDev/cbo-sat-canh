/** Cấu hình tên tổ chức hiển thị toàn website — admin chỉnh ở /admin/giao-dien. */
export type SiteInfo = {
  name: string;
};

export const DEFAULT_SITE_NAME = "Tổ chức dựa vào cộng đồng CBO Sát Cánh";

export const DEFAULT_SITE: SiteInfo = { name: DEFAULT_SITE_NAME };

const MAX_NAME = 120;

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeSite(input: unknown): SiteInfo {
  const obj = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const name = asString(obj.name).slice(0, MAX_NAME);
  return { name: name || DEFAULT_SITE_NAME };
}

export function validateSiteName(raw: string): string | null {
  const name = raw.trim();
  if (!name) return "Tên tổ chức không được để trống.";
  if (name.length > MAX_NAME) return `Tên tổ chức tối đa ${MAX_NAME} ký tự.`;
  return null;
}
