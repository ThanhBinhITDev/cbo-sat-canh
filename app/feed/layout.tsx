import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { normalizeBrand, FALLBACK_LOGO_SQUARE } from "@/lib/brand";
import { normalizeSite } from "@/lib/site";
import FeedShell from "@/components/feed/FeedShell";

export const dynamic = "force-dynamic";

export default async function FeedLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/dang-nhap?den=/feed");
  if (!user.profile) redirect("/");
  const settings = await getSettings();
  const brand = normalizeBrand(settings.brand);
  const site = normalizeSite(settings.site);
  return (
    <FeedShell fullName={user.profile.full_name} email={user.email} role={user.profile.role} avatarUrl={user.profile.avatar_url} logoSquareUrl={brand.logoSquare || FALLBACK_LOGO_SQUARE} siteName={site.name}>
      {children}
    </FeedShell>
  );
}
