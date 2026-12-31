import type { Metadata } from "next";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingContact from "@/components/site/FloatingContact";
import SignupForm from "@/components/site/SignupForm";
import { getContent, absoluteUrl } from "@/lib/settings";
import { ogImageUrl } from "@/lib/og";

export const dynamic = "force-dynamic";

const TITLE = "Đăng ký tham gia";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  const DESCRIPTION = `Gửi đơn đăng ký tham gia ${site.name}. Quản trị viên sẽ kiểm tra thông tin và phản hồi qua email.`;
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
      url: absoluteUrl("/dang-ky"),
      images: [{ url: OG_IMAGE, alt: TITLE }],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: [{ url: OG_IMAGE, alt: TITLE }],
    },
  };
}

export default async function SignupPage() {
  const content = await getContent();

  return (
    <>
      <Header header={content.header} logoUrl={content.brand.logoWide} siteName={content.site.name} />
      <main className="flex-1">
        <div className="border-b border-line" style={{ background: "var(--brand-muted)" }}>
          <div className="container-site py-12 text-center">
            <span className="section-kicker">Thành viên</span>
            <h1 className="section-title">Đăng ký tham gia {content.site.name}</h1>
            <p className="mx-auto mt-3 max-w-2xl text-ink/70">
              Điền thông tin bên dưới. Quản trị viên sẽ kiểm tra và tạo tài khoản
              nội bộ cho bạn — sau khi được duyệt, bạn có thể tạo thẻ nhân viên và
              truy cập trang cá nhân.
            </p>
          </div>
        </div>

        <section className="section bg-surface">
          <div className="container-site grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="space-y-5">
              <div className="card p-5">
                <h2 className="text-base font-bold">Quy trình duyệt</h2>
                <ol className="mt-3 space-y-3 text-sm text-ink/75">
                  {[
                    "Bạn điền thông tin, tự đặt mật khẩu và gửi đơn.",
                    "Quản trị viên kiểm tra thông tin, có thể liên hệ để xác minh.",
                    "Quản trị viên duyệt — tài khoản được kích hoạt.",
                    "Đăng nhập bằng email + mật khẩu của bạn, rồi tạo thẻ nhân viên.",
                  ].map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-black text-white"
                        style={{ background: "var(--brand-primary)" }}
                      >
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="card p-5">
                <h2 className="text-base font-bold">Lưu ý</h2>
                <ul className="mt-3 space-y-2 text-sm text-ink/75">
                  <li>• Thông tin của bạn chỉ dùng để xét duyệt, không công khai.</li>
                  <li>• Mỗi email chỉ nên gửi một đơn đang chờ duyệt.</li>
                  <li>• Cần hỗ trợ? Gọi hotline {content.contact.hotline[0] ?? ""}.</li>
                </ul>
              </div>
            </div>

            <SignupForm />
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
