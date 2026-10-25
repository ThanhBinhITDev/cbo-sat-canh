import { redirect } from "next/navigation";

/**
 * Đường dẫn cũ — trang đăng nhập đã chuyển ra ngoài khu quản trị (/dang-nhap)
 * để dùng chung một form cho mọi vai trò. Giữ route này để link/bookmark cũ
 * vẫn hoạt động.
 */
export default async function LegacyLoginRedirect({
  searchParams,
}: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const raw = typeof sp.den === "string" ? sp.den : "";
  const den =
    (raw === "/admin" || raw.startsWith("/admin/")) &&
    !raw.startsWith("//") &&
    !raw.includes("..")
      ? raw
      : "";
  redirect(den ? `/dang-nhap?den=${encodeURIComponent(den)}` : "/dang-nhap");
}
