"use client";

import { Globe, Link2, MousePointerClick, Search } from "lucide-react";
import {
  FacebookLogo,
  GoogleLogo,
  InstagramLogo,
  ThreadsLogo,
  TikTokLogo,
  YouTubeLogo,
  ZaloLogo,
} from "@/components/admin/SourceLogos";

type Source = { key: string; label: string; views: number };

/** Nhãn ngắn + màu + logo cho từng nguồn khách. */
const META: Record<
  string,
  {
    short: string;
    grad: string;
    ink: string;
    chip: string;
    Logo?: typeof GoogleLogo;
    Icon?: typeof Globe;
  }
> = {
  google: {
    short: "Google",
    grad: "from-blue-50 via-sky-50 to-sky-100",
    ink: "text-sky-700",
    chip: "bg-white text-[#4285F4]",
    Logo: GoogleLogo,
  },
  facebook: {
    short: "Facebook",
    grad: "from-blue-50 via-indigo-50 to-blue-100",
    ink: "text-blue-700",
    chip: "bg-white text-[#1877F2]",
    Logo: FacebookLogo,
  },
  zalo: {
    short: "Zalo",
    grad: "from-sky-50 via-cyan-50 to-cyan-100",
    ink: "text-cyan-700",
    chip: "bg-white text-[#0068FF]",
    Logo: ZaloLogo,
  },
  youtube: {
    short: "YouTube",
    grad: "from-rose-50 via-red-50 to-red-100",
    ink: "text-red-700",
    chip: "bg-white text-[#FF0000]",
    Logo: YouTubeLogo,
  },
  tiktok: {
    short: "TikTok",
    grad: "from-slate-50 via-zinc-50 to-slate-100",
    ink: "text-slate-800",
    chip: "bg-white text-black",
    Logo: TikTokLogo,
  },
  instagram: {
    short: "Instagram",
    grad: "from-pink-50 via-fuchsia-50 to-fuchsia-100",
    ink: "text-fuchsia-700",
    chip: "bg-white text-[#E4405F]",
    Logo: InstagramLogo,
  },
  threads: {
    short: "Threads",
    grad: "from-zinc-50 via-neutral-50 to-neutral-100",
    ink: "text-neutral-800",
    chip: "bg-white text-black",
    Logo: ThreadsLogo,
  },
  "search-other": {
    short: "Tìm kiếm khác",
    grad: "from-violet-50 via-purple-50 to-purple-100",
    ink: "text-violet-700",
    chip: "bg-white text-violet-600",
    Icon: Search,
  },
  direct: {
    short: "Truy cập trực tiếp",
    grad: "from-emerald-50 via-green-50 to-green-100",
    ink: "text-emerald-700",
    chip: "bg-white text-emerald-600",
    Icon: MousePointerClick,
  },
  internal: {
    short: "Trang nội bộ",
    grad: "from-amber-50 via-yellow-50 to-yellow-100",
    ink: "text-amber-800",
    chip: "bg-white text-amber-600",
    Icon: Link2,
  },
  other: {
    short: "Nguồn khác",
    grad: "from-gray-50 via-slate-50 to-slate-100",
    ink: "text-slate-700",
    chip: "bg-white text-slate-600",
    Icon: Globe,
  },
};

function pct(views: number, total: number): string {
  if (!total) return "0%";
  const p = (views / total) * 100;
  return p >= 10 ? `${Math.round(p)}%` : `${p.toFixed(1)}%`;
}

/** Lưới thẻ nguồn khách: mỗi nguồn một thẻ gradient + logo mạng xã hội. */
export default function SourceCards({ data }: { data: Source[] }) {
  const total = data.reduce((s, d) => s + d.views, 0);
  if (data.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {data.map((s) => {
        const m = META[s.key] ?? META.other;
        const Logo = m.Logo;
        const Icon = m.Icon;
        return (
          <div
            key={s.key}
            className={`relative overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-br ${m.grad} p-4 shadow-[0_1px_2px_rgb(16_24_40/0.04)]`}
          >
            {/* Hoạ tiết: logo lớn mờ chìm góc dưới-phải */}
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-5 -right-4 rotate-[-10deg] text-black/10 [&>svg]:h-24 [&>svg]:w-24"
            >
              {Logo ? (
                <Logo />
              ) : Icon ? (
                <Icon className="h-24 w-24" />
              ) : null}
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/50"
            />

            <div className="relative flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold uppercase tracking-wide text-gray-600">
                  {m.short}
                </p>
                <p className={`mt-1.5 text-2xl font-extrabold leading-none ${m.ink}`}>
                  {s.views.toLocaleString("vi-VN")}
                </p>
                <p className="mt-1 text-[11px] font-medium text-gray-600">lượt truy cập</p>
              </div>
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl shadow-sm ring-1 ring-black/5 ${m.chip}`}
              >
                {Logo ? (
                  <Logo className="h-5 w-5" />
                ) : Icon ? (
                  <Icon size={20} />
                ) : (
                  <Globe size={20} />
                )}
              </span>
            </div>

            <div className="relative mt-3 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/70">
                <div
                  className={`h-full rounded-full ${m.ink.replace("text-", "bg-")} opacity-80`}
                  style={{ width: `${total ? Math.max(2, (s.views / total) * 100) : 0}%` }}
                />
              </div>
              <span className={`text-xs font-bold ${m.ink}`}>{pct(s.views, total)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
