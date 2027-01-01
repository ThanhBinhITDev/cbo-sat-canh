import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingContact from "@/components/site/FloatingContact";
import { absoluteUrl, getContent } from "@/lib/settings";
import { ogImageUrl } from "@/lib/og";

export const dynamic = "force-dynamic";

const TITLE = "Chính sách bảo mật";
const UPDATED = "01/01/2027";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  const DESCRIPTION = `Chính sách bảo mật của ${site.name}: dữ liệu cá nhân được thu thập, sử dụng và bảo vệ như thế nào.`;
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
      url: absoluteUrl("/chinh-sach-bao-mat"),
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

function Section({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-9">
      <h2 className="mb-3 flex items-start gap-3 text-lg font-extrabold text-primary-dark">
        <span
          className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-black text-white"
          style={{ background: "var(--brand-primary)" }}
        >
          {n}
        </span>
        {title}
      </h2>
      <div className="space-y-3 text-[0.95rem] leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}

export default async function PrivacyPolicyPage() {
  const content = await getContent();
  const { contact, site } = content;

  return (
    <>
      <Header header={content.header} logoUrl={content.brand.logoWide} siteName={site.name} />
      <main className="flex-1 pt-0">
        <div className="border-b border-line" style={{ background: "var(--brand-muted)" }}>
          <div className="container-site py-12 text-center">
            <span className="section-kicker">Pháp lý</span>
            <h1 className="section-title">Chính sách bảo mật</h1>
            <p className="mx-auto mt-3 max-w-2xl text-ink/70">
              Cách {site.name} thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân của bạn.
            </p>
            <p className="mt-3 text-xs font-semibold text-ink/50">Cập nhật lần cuối: {UPDATED}</p>
          </div>
        </div>

        <div className="bg-surface">
          <article className="container-site max-w-3xl py-12">
            <div
              className="mb-8 flex items-start gap-3 rounded-2xl border border-line p-4 text-sm leading-relaxed text-ink/75"
              style={{ background: "var(--brand-muted)" }}
            >
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />
              <p>
                Chúng tôi hiểu rằng thông tin bạn chia sẻ có thể liên quan đến sức khỏe và đời tư.
                Vì vậy thông tin của bạn được xử lý ở mức tối thiểu cần thiết, không chia sẻ cho
                bên thứ ba và chỉ dùng để hỗ trợ bạn.
              </p>
            </div>

            <Section n={1} title="Đơn vị quản lý thông tin">
              <p>
                <strong>{site.name}</strong>, địa chỉ {contact.address}, là đơn vị quản lý và chịu
                trách nhiệm về thông tin cá nhân được gửi qua website này.
              </p>
              <p>
                Liên hệ về dữ liệu cá nhân:{" "}
                <a className="font-semibold text-primary underline" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>{" "}
                hoặc hotline{" "}
                <strong>{contact.hotline.join(" – ")}</strong>.
              </p>
            </Section>

            <Section n={2} title="Thông tin chúng tôi thu thập">
              <p>Chúng tôi chỉ thu thập những dữ liệu bạn tự nguyện gửi lên qua các biểu mẫu:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Biểu mẫu liên hệ / hỏi đáp:</strong> họ và tên, số điện thoại, email (không
                  bắt buộc), dịch vụ quan tâm, nội dung câu hỏi.
                </li>
                <li>
                  <strong>Đăng ký nhận tin:</strong> email đăng ký, nơi đăng ký (vị trí biểu mẫu) và
                  tên nếu bạn cung cấp.
                </li>
                <li>
                  <strong>Đơn đăng ký tài khoản thành viên:</strong> họ tên, email, số điện thoại,
                  thông tin giới thiệu, mật khẩu (được mã hóa một chiều khi lưu trữ).
                </li>
                <li>
                  <strong>Yêu cầu tạo thẻ nhân viên:</strong> họ tên, chức danh, thông tin in trên
                  thẻ và ảnh chân dung bạn tải lên (nếu có).
                </li>
              </ul>
              <p>
                Ngoài ra, khi bạn truy cập website, hệ thống ghi nhận thống kê lượt xem gồm: đường
                dẫn trang, nguồn giới thiệu, thời điểm xem và mã khách tạm thời được băm từ địa chỉ
                IP và trình duyệt bằng thuật toán SHA-256. <strong>Chúng tôi không lưu địa chỉ IP
                thô.</strong>
              </p>
              <p>
                Chúng tôi <strong>không</strong> sử dụng cookie quảng cáo, không nhúng mã theo dõi
                của bên thứ ba (như Google Analytics, Facebook Pixel) và không thu thập dữ liệu vị
                trí hay danh bạ điện thoại. Cookie chỉ được dùng để duy trì phiên đăng nhập cho
                quản trị viên và thành viên đã có tài khoản.
              </p>
            </Section>

            <Section n={3} title="Mục đích sử dụng">
              <ul className="list-disc space-y-2 pl-5">
                <li>Phản hồi câu hỏi, tư vấn và liên hệ lại theo yêu cầu của bạn.</li>
                <li>Gửi tin tức, thông tin hoạt động nếu bạn đã đăng ký nhận tin.</li>
                <li>Xem xét đơn đăng ký tài khoản thành viên và cấp quyền truy cập khi được duyệt.</li>
                <li>In ấn, cấp thẻ nhân viên theo yêu cầu.</li>
                <li>Thống kê, đánh giá hiệu quả hoạt động truyền thông của website.</li>
              </ul>
              <p>
                Chúng tôi không dùng thông tin của bạn cho mục đích quảng cáo thương mại, không bán,
                không cho thuê và không chuyển giao cho bên thứ ba, trừ khi có yêu cầu hợp pháp từ
                cơ quan nhà nước có thẩm quyền hoặc bạn đồng ý.
              </p>
            </Section>

            <Section n={4} title="Sự đồng ý của bạn">
              <p>
                Các biểu mẫu trên website đều có ô xác nhận đồng ý với chính sách này trước khi gửi.
                Bạn có thể gửi câu hỏi mà không cần đồng ý nhận tin quảng bá; việc gửi biểu mẫu đồng
                nghĩa với việc bạn cho phép chúng tôi xử lý thông tin để phản hồi yêu cầu đó.
              </p>
              <p>
                Bạn có thể rút lại sự đồng ý bất cứ lúc nào theo hướng dẫn ở mục 7.
              </p>
            </Section>

            <Section n={5} title="Lưu trữ và bảo mật">
              <p>
                Dữ liệu được lưu trữ trên hạ tầng cơ sở dữ liệu Supabase (PostgreSQL), trong vùng lưu
                trữ được kiểm soát quyền truy cập. Chỉ quản trị viên được phân quyền theo vai trò
                mới đọc được dữ liệu biểu mẫu; website công khai không hiển thị thông tin liên hệ cá
                nhân của người gửi.
              </p>
              <p>
                Chúng tôi áp dụng các biện pháp kỹ thuật như phân quyền theo vai trò, giới hạn tần
                suất gửi biểu mẫu và kiểm tra tự động để hạn chế thư rác, lưu trữ mật khẩu dưới dạng
                băm. Tuy nhiên, không có hệ thống nào an toàn tuyệt đối 100%; trong trường hợp phát
                hiện sự cố lộ dữ liệu, chúng tôi sẽ thông báo cho người bị ảnh hưởng và cơ quan có
                thẩm quyền theo quy định pháp luật.
              </p>
            </Section>

            <Section n={6} title="Thời gian lưu trữ">
              <p>
                Dữ liệu liên hệ được lưu cho đến khi bạn yêu cầu xóa hoặc khi không còn cần thiết
                cho mục đích tư vấn đã nêu. Dữ liệu newsletter được lưu cho đến khi bạn hủy đăng ký.
                Dữ liệu thống kê truy cập (đã ẩn danh) được lưu để tính toán số liệu theo tháng.
              </p>
            </Section>

            <Section n={7} title="Quyền của bạn">
              <p>
                Bạn có quyền yêu cầu xem, chỉnh sửa, xóa thông tin cá nhân, rút lại sự đồng ý hoặc
                phản đối việc xử lý dữ liệu. Chúng tôi sẽ phản hồi trong thời hạn pháp luật quy định
                kể từ khi nhận được yêu cầu.
              </p>
              <p>
                Để thực hiện các quyền trên, hãy gửi email tới{" "}
                <a className="font-semibold text-primary underline" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>{" "}
                hoặc gọi hotline <strong>{contact.hotline.join(" – ")}</strong> với tiêu đề/yêu cầu rõ
                nội dung. Chúng tôi có thể đề nghị bạn xác nhận lại số điện thoại hoặc email để
                bảo vệ thông tin của bạn.
              </p>
            </Section>

            <Section n={8} title="Người chưa thành niên">
              <p>
                Website phục vụ cộng đồng và có thể có người dưới 18 tuổi tìm thông tin. Nếu bạn dưới
                18 tuổi, hãy gửi yêu cầu qua người giám hộ hoặc liên hệ hotline để được hướng dẫn.
              </p>
            </Section>

            <Section n={9} title="Thay đổi chính sách">
              <p>
                Chính sách này có thể được cập nhật khi hoạt động của website thay đổi. Phiên bản
                mới sẽ được đăng tại trang này kèm ngày cập nhật. Các thay đổi quan trọng sẽ được
                thông báo trên website.
              </p>
            </Section>

            <div className="mt-10 rounded-2xl border border-line p-5 text-sm text-ink/70">
              <p>
                Xem thêm{" "}
                <Link href="/dieu-khoan" className="font-semibold text-primary underline">
                  Điều khoản sử dụng
                </Link>{" "}
                khi sử dụng các biểu mẫu trên website.
              </p>
            </div>
          </article>
        </div>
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
