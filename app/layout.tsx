import type { Metadata } from "next";
import { Suspense } from "react";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { normalizeTheme, themeToStyle } from "@/lib/theme";
import { normalizeBrand } from "@/lib/brand";
import { normalizeSite, DEFAULT_SITE_NAME } from "@/lib/site";
import { normalizeLoader } from "@/lib/loader";
import { normalizeToast } from "@/lib/toast";
import GlobalLoader from "@/components/site/GlobalLoader";
import LoaderTriggers from "@/components/site/LoaderTriggers";
import TetDecorations from "@/components/site/TetDecorations";
import CardFx from "@/components/site/CardFx";
import { Toaster } from "react-hot-toast";
import FlashToast from "@/components/shared/FlashToast";
import ToastConfigSync from "@/components/shared/ToastConfigSync";
import { ogImageUrl } from "@/lib/og";
import { SITE_URL } from "@/lib/env";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const seo = (settings.seo ?? {}) as { title?: string; description?: string };
  const brand = normalizeBrand(settings.brand);
  const site = normalizeSite(settings.site);
  const title = seo.title ?? `${site.name} — Y tế cộng đồng & thiện nguyện xã hội`;
  const description =
    seo.description ??
    "Xét nghiệm nhanh HIV/STIs, PrEP, PEP, chuyển gửi điều trị ARV. Đồng hành cùng cộng đồng khỏe mạnh, bình đẳng, nhân ái.";

  // Favicon theo chế độ trình duyệt: cả 2 ô → 2 link media; 1 ô → 1 link chung; không có → /favicon.ico.
  const { faviconLight: favLight, faviconDark: favDark } = brand;
  const icons: Metadata["icons"] =
    favLight && favDark
      ? {
          icon: [
            { url: favLight, media: "(prefers-color-scheme: light)" },
            { url: favDark, media: "(prefers-color-scheme: dark)" },
          ],
        }
      : { icon: favLight || favDark || "/favicon.ico" };

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${site.name}` },
    description,
    icons,
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: site.name,
      title,
      description,
      url: SITE_URL,
      images: [{ url: ogImageUrl({ title, description }), alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImageUrl({ title, description }), alt: title }],
    },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();
  const site = normalizeSite(settings.site);
  const theme = normalizeTheme(settings.theme);
  const style = themeToStyle(theme);
  const loader = normalizeLoader(settings.loader);
  const loaderActive = loader.enabled;
  const toastCfg = normalizeToast(settings.toast);

  return (
    <html
      lang="vi"
      className={`${beVietnam.variable} h-full antialiased`}
      style={style}
      data-scroll-behavior="smooth"
      data-site-name={site.name}
    >
      <head>
        {/* Script tĩnh đồng bộ (không inline, không async) để chạy trước khi React render, tránh FOUC. Chỉ áp dụng override đúng phiên bản v=2. */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){try{var o=localStorage.getItem('cbosc.theme.override');if(!o)return;var t=JSON.parse(o);if(!t||t.v!==2)return;var r=document.documentElement.style,m={primary:'--brand-primary',dark:'--brand-dark',ink:'--brand-ink',surface:'--brand-surface',muted:'--brand-muted',accent:'--brand-accent',line:'--brand-line'};Object.keys(m).forEach(function(k){if(typeof t[k]==='string')r.setProperty(m[k],t[k]);});if(typeof t.radius==='number')r.setProperty('--brand-radius',t.radius+'px');if(typeof t.fontScale==='number')r.setProperty('--brand-font-scale',String(t.fontScale));}catch(e){}})();" }} />
        {loaderActive && loader.oncePerSession && (
          <script dangerouslySetInnerHTML={{ __html: "(function(){try{if(sessionStorage.getItem('cbosc.loader.shown')==='1'){document.documentElement.setAttribute('data-loader-skip','');}}catch(e){}})();" }} />
        )}
        {loaderActive && loader.imageUrl && (
          <link rel="preload" as="image" href={loader.imageUrl} />
        )}
      </head>
      <body className="min-h-full flex flex-col">
        <GlobalLoader config={loader} />
        <Toaster
          containerClassName="z-[110]"
          position={toastCfg.position}
          toastOptions={{ duration: toastCfg.successDurationMs }}
        />
        <ToastConfigSync config={toastCfg} />
        <Suspense fallback={null}>
          <FlashToast config={toastCfg} />
        </Suspense>
        <Suspense fallback={null}>
          <LoaderTriggers enabled={loaderActive} />
        </Suspense>
        {children}
        <CardFx />
        <TetDecorations />
      </body>
    </html>
  );
}
