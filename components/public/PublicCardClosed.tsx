import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingContact from "@/components/site/FloatingContact";
import type { getContent } from "@/lib/settings";

type Content = Awaited<ReturnType<typeof getContent>>;

export default function PublicCardClosed({ content }: { content: Content }) {
  return (
    <>
      <Header header={content.header} logoUrl={content.brand.logoWide} siteName={content.site.name} />
      <main className="flex-1">
        <div className="border-b border-line" style={{ background: "var(--brand-muted)" }}>
          <div className="container-site py-16 text-center">
            <span className="section-kicker">Đã ngừng</span>
            <h1 className="section-title mt-2">Trang tạo thẻ đã ngừng hoạt động</h1>
            <p className="mx-auto mt-3 max-w-xl text-ink/70">
              Công cụ tạo và gửi thẻ nhân viên trên website đã được tắt. Các yêu cầu gửi trước đó
              vẫn được ban quản trị xử lý bình thường.
            </p>
          </div>
        </div>
        <section className="section bg-surface">
          <div className="container-site">
            <div className="card mx-auto max-w-xl px-6 py-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-muted text-primary">
                <LockKeyhole size={22} aria-hidden />
              </span>
              <p className="mt-4 text-base font-bold">Cần hỗ trợ về thẻ?</p>
              <p className="mt-2 text-sm text-ink/65">
                Vui lòng liên hệ ban quản trị qua hotline hoặc nút liên hệ ở góc màn hình.
              </p>
              <Link href="/" className="btn btn-primary mt-5 !py-2.5 text-sm">
                Về trang chủ
              </Link>
            </div>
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
