import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingContact from "@/components/site/FloatingContact";
import { absoluteUrl, getContent } from "@/lib/settings";
import { ogImageUrl } from "@/lib/og";

export const dynamic = "force-dynamic";

const TITLE = "Điều khoản sử dụng";
const UPDATED = "01/01/2027";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  const DESCRIPTION = `Điều khoản sử dụng website ${site.name}: quyền và trách nhiệm của người truy cập, nội dung thông tin và tài khoản thành viên.`;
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
      url: absoluteUrl("/dieu-khoan"),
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

export default async function TermsPage() {
  const content = await getContent();
  const { contact, site } = content;

  return (
    <>
      <Header header={content.header} logoUrl={content.brand.logoWide} siteName={site.name} />
      <main className="flex-1 pt-0">
        <div className="border-b border-line" style={{ background: "var(--brand-muted)" }}>
          <div className="container-site py-12 text-center">
            <span className="section-kicker">Pháp lý</span>
            <h1 className="section-title">Điều khoản sử dụng</h1>
            <p className="mx-auto mt-3 max-w-2xl text-ink/70">
              Quy định khi bạn truy cập và sử dụng website {site.name}.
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
              <Info size={20} className="mt-0.5 shrink-0 text-primary" />
              <p>
                Khi truy cập website này, bạn được xem là đã đọc và đồng ý với các điều khoản dưới
                đây. Nếu không đồng ý, vui lòng dừng sử dụng website.
              </p>
            </div>

            <Section n={1} title="Phạm vi hoạt động">
              <p>
                Website là kênh thông tin và tư vấn của <strong>{site.name}</strong> — tổ chức hoạt
                động vì cộng đồng trong lĩnh vực phòng, chống HIV/AIDS và chăm sóc sức khỏe cộng
                đồng tại {contact.address}.
              </p>
              <p>
                Nội dung trên website nhằm mục đích thông tin, giáo dục sức khỏe và kết nối người
                cần hỗ trợ với dịch vụ phù hợp.
              </p>
            </Section>

            <Section n={2} title="Thông tin y tế và giới hạn trách nhiệm">
              <p>
                Các bài viết, câu hỏi thường gặp và nội dung tư vấn trên website chỉ mang tính
                tham khảo, <strong>không thay thế</strong> việc khám, xét nghiệm, chẩn đoán và chỉ
                định điều trị của bác sĩ hoặc cơ sở y tế có thẩm quyền.
              </p>
              <p>
                Website không thực hiện chẩn đoán hay kê đơn trực tuyến. Trong trường hợp khẩn cấp
                hoặc có dấu hiệu nguy hiểm, hãy gọi ngay hotline{" "}
                <strong>{contact.hotline.join(" – ")}</strong> hoặc đến cơ sở y tế gần nhất.
              </p>
              <p>
                Chúng tôi cố gắng cập nhật thông tin chính xác nhưng không bảo đảm nội dung luôn
                đầy đủ, kịp thời hoặc phù hợp với từng trường hợp cụ thể.
              </p>
            </Section>

            <Section n={3} title="Trách nhiệm của người sử dụng">
              <p>Khi sử dụng website và gửi thông tin qua các biểu mẫu, bạn cam kết:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Cung cấp thông tin trung thực và chỉ gửi thông tin của chính mình hoặc khi được phép.</li>
                <li>Không gửi nội dung trái pháp luật, xúc phạm, quấy rối, phân biệt đối xử hoặc thông tin sai lệch.</li>
                <li>Không sử dụng biểu mẫu để phát tán thư rác, quảng cáo hoặc mã độc.</li>
                <li>Không tấn công, dò quét, thu thập dữ liệu trái phép hoặc làm gián đoạn hoạt động của website.</li>
                <li>Không mạo danh tổ chức, cán bộ, thành viên hoặc người khác.</li>
              </ul>
              <p>
                Chúng tôi có thể từ chối phản hồi, khóa tài khoản hoặc xóa nội dung vi phạm mà không
                cần báo trước.
              </p>
            </Section>

            <Section n={4} title="Tài khoản thành viên">
              <p>
                Một số khu vực chỉ dành cho thành viên và quản trị viên được cấp tài khoản. Đơn đăng
                ký được xem xét trước khi kích hoạt; chúng tôi có thể từ chối đơn mà không cần nêu
                lý do chi tiết.
              </p>
              <p>
                Bạn có trách nhiệm bảo mật mật khẩu và thông tin đăng nhập của mình. Hãy thông báo
                ngay cho chúng tôi nếu phát hiện tài khoản bị truy cập trái phép.
              </p>
            </Section>

            <Section n={5} title="Tạo thẻ nhân viên">
              <p>
                Công cụ tạo thẻ trên website chỉ dùng để tạo thẻ cho thành viên, tình nguyện viên
                của tổ chức. Bạn không được dùng để giả mạo, làm thẻ giả hoặc gây hiểu nhầm rằng bạn
                là cán bộ của tổ chức hay cơ quan nhà nước.
              </p>
              <p>
                Thẻ do công cụ tạo ra chỉ có giá trị sau khi được ban quản trị duyệt và phát hành
                chính thức.
              </p>
            </Section>

            <Section n={6} title="Nội dung, bản quyền và trích dẫn">
              <p>
                Nội dung do {site.name} biên soạn thuộc quyền của tổ chức. Bạn có thể chia sẻ lại
                kèm tên nguồn và đường dẫn tới bài viết gốc; việc sử dụng cho mục đích thương mại
                cần có sự đồng ý bằng văn bản.
              </p>
              <p>
                Một số bài viết tổng hợp từ nguồn bên ngoài sẽ ghi rõ nguồn tham khảo. Nếu bạn là
                chủ sở hữu nội dung và cho rằng việc sử dụng chưa phù hợp, vui lòng liên hệ để chúng
                tôi xem xét, chỉnh sửa hoặc gỡ bỏ.
              </p>
              <p>
                Tên, logo và nhận diện của các đối tác, cơ quan, tổ chức được nêu trên website nhằm
                mục đích thông tin về hoạt động phối hợp; các nhãn hiệu này thuộc về chủ sở hữu
                tương ứng.
              </p>
            </Section>

            <Section n={7} title="Liên kết bên ngoài">
              <p>
                Website có thể dẫn tới trang của bên thứ ba (Facebook, Zalo, trang của đối tác...).
                Chúng tôi không kiểm soát và không chịu trách nhiệm về nội dung, chính sách bảo mật
                hay hoạt động của các trang đó.
              </p>
            </Section>

            <Section n={8} title="Thay đổi điều khoản">
              <p>
                Chúng tôi có thể sửa đổi điều khoản này khi cần thiết. Phiên bản mới có hiệu lực kể
                từ khi được đăng tại trang này kèm ngày cập nhật. Việc tiếp tục sử dụng website sau
                khi điều khoản thay đổi đồng nghĩa bạn chấp nhận nội dung mới.
              </p>
            </Section>

            <Section n={9} title="Pháp luật áp dụng và giải quyết tranh chấp">
              <p>
                Các điều khoản này được điều chỉnh bởi pháp luật Việt Nam. Mọi tranh chấp phát sinh
                sẽ được ưu tiên giải quyết thông qua thương lượng, hòa giải; nếu không đạt kết quả,
                sẽ do cơ quan có thẩm quyền tại Việt Nam giải quyết theo quy định.
              </p>
            </Section>

            <Section n={10} title="Liên hệ">
              <p>
                Mọi câu hỏi về điều khoản sử dụng, vui lòng liên hệ{" "}
                <a className="font-semibold text-primary underline" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>{" "}
                hoặc hotline <strong>{contact.hotline.join(" – ")}</strong>.
              </p>
            </Section>

            <div className="mt-10 rounded-2xl border border-line p-5 text-sm text-ink/70">
              <p>
                Xem thêm{" "}
                <Link href="/chinh-sach-bao-mat" className="font-semibold text-primary underline">
                  Chính sách bảo mật
                </Link>{" "}
                để biết cách chúng tôi xử lý dữ liệu cá nhân của bạn.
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
