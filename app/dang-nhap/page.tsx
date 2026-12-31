import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginPanel from "@/components/admin/LoginPanel";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { normalizeBrand } from "@/lib/brand";
import { normalizeSite } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = normalizeSite((await getSettings()).site);
  return {
    title: "Đăng nhập",
    description: `Đăng nhập khu vực nội bộ của ${site.name}.`,
    robots: { index: false, follow: false },
  };
}

export default async function LoginPage({ searchParams }: PageProps<"/dang-nhap">) {
  const user = await getSessionUser();
  if (user?.profile) redirect(user.profile.role === "admin" ? "/admin" : "/feed");

  const sp = await searchParams;
  const raw = typeof sp.den === "string" ? sp.den : "";
  const den =
    ((raw === "/admin" || raw.startsWith("/admin/")) ||
      (raw === "/feed" || raw.startsWith("/feed/"))) &&
    !raw.startsWith("//") &&
    !raw.includes("..")
      ? raw
      : "";
  const settings = await getSettings();
  const brand = normalizeBrand(settings.brand);
  const site = normalizeSite(settings.site);

  return <LoginPanel logoSquareUrl={brand.logoSquare} redirectTo={den} siteName={site.name} />;
}
