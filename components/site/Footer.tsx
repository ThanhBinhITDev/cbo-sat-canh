import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Clock, HeartHandshake } from "lucide-react";
import TetSectionMascot from "@/components/site/TetMascotBadge";
import { FacebookIcon } from "@/components/site/BrandIcons";
import type { ContactInfo } from "@/lib/types";

type Props = {
  contact: ContactInfo;
  slogan: string;
  copyright: string;
  address: string;
  logoUrl?: string | null;
  siteName?: string;
  /** false = giao diện gốc, không trang trí Tết (dùng cho trang pháp lý). */
  festive?: boolean;
};

const QUICK_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/#gioi-thieu", label: "Giới thiệu" },
  { href: "/#dich-vu", label: "Dịch vụ" },
  { href: "/tin-tuc", label: "Tin tức" },
  { href: "/lien-he", label: "Liên hệ" },
];

const SERVICES = [
  "Xét nghiệm nhanh HIV/STIs",
  "Dự phòng trước phơi nhiễm (PrEP)",
  "Dự phòng sau phơi nhiễm (PEP)",
  "Chuyển gửi điều trị HIV (ARV)",
];

export default function Footer({
  contact,
  slogan,
  copyright,
  address,
  logoUrl,
  siteName,
  festive = true,
}: Props) {
  const orgName = (siteName || "").trim() || "Tổ chức dựa vào cộng đồng CBO Sát Cánh";
  return (
    <footer className="relative mt-auto overflow-hidden bg-primary-dark text-white">
      {festive && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage: "url('/images/tet-2027/pattern-song-vang-tet-seamless.svg')",
              backgroundRepeat: "repeat",
              backgroundSize: "80px 40px",
            }}
          />
          <img
            src="/images/tet-2027/phao-hoa-vang-do.svg"
            alt=""
            aria-hidden="true"
            width={110}
            height={110}
            className="tet-firework-pulse pointer-events-none absolute right-6 top-6 hidden w-24 opacity-45 lg:block"
          />
        </>
      )}
      <div className="container-site relative z-10 grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Image
            src={logoUrl || "/images/brand/logo-cau.png"}
            alt={`Logo ${orgName}`}
            width={200}
            height={52}
            className="h-12 w-auto"
          />
          <p className="mt-4 text-sm leading-relaxed text-white/75">{slogan}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <HeartHandshake size={14} /> Thành lập 04/12/2022
          </p>
          {festive && (
            <>
              <div className="mt-4">
                <img
                  src="/images/tet-2027/badge-tet-2027-dinh-mui.svg"
                  alt="Chúc Mừng Năm Mới Tết 2027 — Xuân Đinh Mùi An Khang"
                  width={184}
                  height={69}
                  className="h-auto w-44 drop-shadow-md"
                />
              </div>
              <div className="mt-4">
                <TetSectionMascot slot="footer" variant="dark" />
              </div>
            </>
          )}
        </div>

        <nav aria-label="Liên kết nhanh">
          <h2 className="mb-4 text-base font-bold text-white">Liên kết nhanh</h2>
          <ul className="space-y-2.5 text-sm text-white/75">
            {QUICK_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 text-base font-bold text-white">Dịch vụ</h2>
          <ul className="space-y-2.5 text-sm text-white/75">
            {SERVICES.map((s) => (
              <li key={s}>
                <Link href="/#dich-vu" className="transition hover:text-white">
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-base font-bold text-white">Liên hệ</h2>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex gap-2.5">
              <Phone size={16} className="mt-0.5 shrink-0 text-white/60" />
              <span className="flex flex-col">
                {contact.hotline.map((h) => (
                  <a
                    key={h}
                    href={`tel:${h.replace(/\D/g, "")}`}
                    className="transition hover:text-white"
                  >
                    {h}
                  </a>
                ))}
              </span>
            </li>
            <li className="flex gap-2.5">
              <Mail size={16} className="mt-0.5 shrink-0 text-white/60" />
              <a href={`mailto:${contact.email}`} className="transition hover:text-white">
                {contact.email}
              </a>
            </li>
            {address && (
              <li className="flex gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-white/60" />
                <span>{address}</span>
              </li>
            )}
            <li className="flex gap-2.5">
              <Clock size={16} className="mt-0.5 shrink-0 text-white/60" />
              <span>{contact.working_hours}</span>
            </li>
            <li>
              <a
                href={contact.fanpage_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-semibold text-white transition hover:bg-white/20"
              >
                <FacebookIcon size={16} />
                {contact.fanpage}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/15">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/60 sm:flex-row">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Y tế cộng đồng · Phòng chống HIV/AIDS · Thiện nguyện xã hội</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <Link href="/chinh-sach-bao-mat" className="transition hover:text-white">
              Chính sách bảo mật
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/dieu-khoan" className="transition hover:text-white">
              Điều khoản sử dụng
            </Link>
          </div>
        </div>
      </div>
      <div className="h-[68px] md:hidden" />
    </footer>
  );
}
