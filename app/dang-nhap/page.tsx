import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginPanel from "@/components/admin/LoginPanel";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { normalizeBrand } from "@/lib/brand";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng nhập",
  description: "Đăng nhập khu vực nội bộ của Tổ chức dựa vào cộng đồng CBO Sát Cánh.",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/dang-nhap">) {
  const user = await getSessionUser();
  if (user?.profile) redirect("/admin");

  const sp = await searchParams;
  const raw = typeof sp.den === "string" ? sp.den : "";
  const den =
    (raw === "/admin" || raw.startsWith("/admin/")) &&
    !raw.startsWith("//") &&
    !raw.includes("..")
      ? raw
      : "";
  const brand = normalizeBrand((await getSettings()).brand);

  return <LoginPanel logoSquareUrl={brand.logoSquare} redirectTo={den} />;
}
