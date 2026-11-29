import type { Metadata } from "next";
import { IdCard } from "lucide-react";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingContact from "@/components/site/FloatingContact";
import PublicCardBuilder from "@/components/public/PublicCardBuilder";
import { FALLBACK_LOGO_SQUARE } from "@/lib/brand";
import { getContent, absoluteUrl } from "@/lib/settings";
import { ogImageUrl } from "@/lib/og";
import { SITE_NAME } from "@/lib/env";

export const dynamic = "force-dynamic";

const TITLE = "Tạo thẻ nhân viên";
const DESCRIPTION =
  "Tạo thẻ nhân viên miễn phí, xem trước trực tiếp và tải về PNG hoặc PDF. Không cần đăng nhập, không lưu dữ liệu trên máy chủ.";
const OG_IMAGE = ogImageUrl({ title: TITLE, description: DESCRIPTION });

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE_NAME,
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

export default async function PublicCardPage() {
  const content = await getContent();

  return (
    <>
      <Header header={content.header} logoUrl={content.brand.logoWide} />
      <main className="flex-1">
        <div className="border-b border-line" style={{ background: "var(--brand-muted)" }}>
          <div className="container-site py-12 text-center">
            <span className="section-kicker">Công cụ miễn phí</span>
            <h1 className="section-title">Tạo thẻ nhân viên</h1>
            <p className="mx-auto mt-3 max-w-2xl text-ink/70">
              Điền thông tin, chọn màu và kích thước, xem trước theo thời gian
              thực rồi tải thẻ PNG hoặc PDF. Không cần đăng nhập — dữ liệu chỉ
              xử lý trên trình duyệt của bạn.
            </p>
            <span
              className="mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
              style={{ background: "var(--brand-primary)", color: "#fff" }}
            >
              <IdCard size={15} aria-hidden /> Dùng ngay, không đăng ký
            </span>
          </div>
        </div>

        <section className="section bg-surface">
          <div className="container-site">
            <PublicCardBuilder
              logoUrl={content.brand.logoSquare || FALLBACK_LOGO_SQUARE}
            />
          </div>
        </section>
      </main>
      <Footer
        contact={content.contact}
        logoUrl={content.brand.logoWide}
        slogan={content.footer.slogan}
        copyright={content.footer.copyright}
        address={content.contact.address}
      />
      <FloatingContact contact={content.contact} />
    </>
  );
}
