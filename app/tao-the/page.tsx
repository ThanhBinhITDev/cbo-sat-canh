import type { Metadata } from "next";
import { ClipboardCheck, Info } from "lucide-react";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingContact from "@/components/site/FloatingContact";
import PublicCardBuilder from "@/components/public/PublicCardBuilder";
import PublicCardClosed from "@/components/public/PublicCardClosed";
import { getPublicCardPageData } from "@/lib/card/public-page";
import { absoluteUrl, getContent } from "@/lib/settings";
import { ogImageUrl } from "@/lib/og";

export const dynamic = "force-dynamic";

const TITLE = "Tạo thẻ nhân viên";
const DESCRIPTION =
  "Tạo thẻ nhân viên miễn phí, xem trước 2 mặt, xuất PNG/PDF và gửi thẻ cho ban quản trị để gộp in A4.";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  const OG_IMAGE = ogImageUrl({ title: TITLE, description: DESCRIPTION });
  return {
    title: TITLE,
    description: DESCRIPTION,
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: site.name,
      title: TITLE,
      description: DESCRIPTION,
      url: absoluteUrl("/tao-the"),
      images: [{ url: OG_IMAGE, alt: TITLE }],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: [OG_IMAGE],
    },
  };
}

export default async function PublicCardPage() {
  const { content, logoOptions, size, backInfo, positionOptions } = await getPublicCardPageData();
  if (!content.cardPublicEnabled) return <PublicCardClosed content={content} />;
  const captchaSiteKey = process.env.TURNSTILE_SITE_KEY?.trim() ?? "";

  return (
    <>
      <Header header={content.header} logoUrl={content.brand.logoWide} siteName={content.site.name} />
      <main className="flex-1">
        <div className="border-b border-line" style={{ background: "var(--brand-muted)" }}>
          <div className="container-site py-12 text-center">
            <span className="section-kicker">Công cụ miễn phí</span>
            <h1 className="section-title">Tạo thẻ nhân viên</h1>
            <p className="mx-auto mt-3 max-w-2xl text-ink/70">
              Điền thông tin, chọn màu, xem trước hai mặt thẻ, xuất PNG/PDF hoặc gửi thẻ cho ban quản
              trị để gộp in A4.
            </p>

            <div className="mx-auto mt-6 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
              <div
                className="rounded-xl border border-line p-4"
                style={{
                  background: "color-mix(in srgb, var(--brand-primary) 9%, var(--brand-surface, #fff))",
                }}
              >
                <p
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide"
                  style={{ color: "var(--brand-primary)" }}
                >
                  <ClipboardCheck size={15} aria-hidden /> Hướng dẫn
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  1. Điền họ tên, chức vụ, mã nhân viên và ảnh đại diện. 2. Chọn logo, kiểu thẻ,
                  bảng màu. 3. Kiểm tra mặt trước/mặt sau. 4. Gửi thẻ hoặc tải PNG/PDF.
                </p>
              </div>
              <div
                className="rounded-xl border border-line p-4"
                style={{
                  background: "color-mix(in srgb, var(--brand-accent) 12%, var(--brand-surface, #fff))",
                }}
              >
                <p
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide"
                  style={{ color: "var(--brand-dark)" }}
                >
                  <Info size={15} aria-hidden /> Lưu ý
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  Logo chỉ chọn từ 3 phiên bản vuông đã lưu trong cấu hình giao diện. Ảnh đại
                  diện chọn từ máy, tối đa 10MB. Gửi thẻ sẽ cập nhật yêu cầu cũ trên cùng máy này.
                </p>
              </div>
            </div>
          </div>
        </div>

        <section className="section bg-surface">
          <div className="container-site">
            <PublicCardBuilder
              logoOptions={logoOptions}
              size={size}
              backInfo={backInfo}
              mode="submit"
              captchaSiteKey={captchaSiteKey}
              positionOptions={positionOptions}
            />
          </div>
        </section>
      </main>
      <Footer
        contact={content.contact}
        logoUrl={content.brand.logoWide}
        siteName={content.site.name}
        slogan={content.footer.slogan}
        copyright={content.footer.copyright}
        address={content.contact.address}
      />
      <FloatingContact contact={content.contact} />
    </>
  );
}
