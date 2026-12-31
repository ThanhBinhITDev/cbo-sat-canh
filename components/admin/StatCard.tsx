import Link from "next/link";
import type { ReactNode } from "react";

export type StatTone = "primary" | "green" | "yellow" | "red" | "gray";

const toneClass: Record<StatTone, string> = {
  primary: "bg-primary/10 text-primary",
  green: "bg-emerald-100 text-emerald-600",
  yellow: "bg-amber-100 text-amber-600",
  red: "bg-red-100 text-red-600",
  gray: "bg-muted text-ink/60",
};

/**
 * Thẻ số liệu dùng chung cho các trang quản trị cộng tác.
 * Có `href` thì thẻ là liên kết; không thì chỉ hiển thị.
 */
export function StatCard({
  icon,
  label,
  value,
  hint,
  href,
  tone = "primary",
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
  href?: string;
  tone?: StatTone;
}) {
  const body = (
    <div className="relative flex items-start justify-between gap-3 p-5">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-ink/70">{label}</p>
        <p className="mt-1.5 text-3xl font-extrabold text-primary-dark">{value}</p>
        {hint && <p className="mt-1 text-xs text-ink/70">{hint}</p>}
      </div>
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${toneClass[tone]}`}
      >
        {icon}
      </span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block bg-surface transition hover:bg-primary/5">
        {body}
      </Link>
    );
  }
  return <div className="bg-surface">{body}</div>;
}

/* ------------------------------------------------------------------ *
 * Thẻ trang trí kiểu dashboard hiện đại: nền gradient pastel, vòng
 * tròn mờ và icon cỡ lớn chìm ở góc dưới-phải. Dùng cho các thẻ KPI
 * ở trang Tổng quan và Phân tích truy cập.
 * ------------------------------------------------------------------ */

const DECOR: Record<
  string,
  { bg: string; ring: string; glow: string; ink: string; chip: string }
> = {
  blue: {
    bg: "from-sky-50 via-blue-50 to-blue-100",
    ring: "bg-blue-200/40",
    glow: "text-blue-600/15",
    ink: "text-blue-700",
    chip: "bg-blue-100 text-blue-600",
  },
  violet: {
    bg: "from-violet-50 via-purple-50 to-purple-100",
    ring: "bg-violet-200/40",
    glow: "text-violet-700/15",
    ink: "text-violet-700",
    chip: "bg-violet-100 text-violet-600",
  },
  green: {
    bg: "from-emerald-50 via-green-50 to-green-100",
    ring: "bg-emerald-200/40",
    glow: "text-emerald-700/15",
    ink: "text-emerald-700",
    chip: "bg-emerald-100 text-emerald-600",
  },
  yellow: {
    bg: "from-amber-50 via-yellow-50 to-yellow-100",
    ring: "bg-amber-200/50",
    glow: "text-amber-700/18",
    ink: "text-amber-800",
    chip: "bg-amber-100 text-amber-700",
  },
  red: {
    bg: "from-rose-50 via-orange-50 to-orange-100",
    ring: "bg-orange-200/50",
    glow: "text-orange-700/18",
    ink: "text-orange-800",
    chip: "bg-orange-100 text-orange-700",
  },
  teal: {
    bg: "from-teal-50 via-cyan-50 to-cyan-100",
    ring: "bg-teal-200/40",
    glow: "text-teal-700/15",
    ink: "text-teal-700",
    chip: "bg-teal-100 text-teal-600",
  },
  indigo: {
    bg: "from-indigo-50 via-indigo-50 to-indigo-100",
    ring: "bg-indigo-200/40",
    glow: "text-indigo-700/15",
    ink: "text-indigo-700",
    chip: "bg-indigo-100 text-indigo-600",
  },
  pink: {
    bg: "from-pink-50 via-rose-50 to-rose-100",
    ring: "bg-pink-200/40",
    glow: "text-pink-700/15",
    ink: "text-pink-700",
    chip: "bg-pink-100 text-pink-600",
  },
};

export type DecorTone = keyof typeof DECOR;

/**
 * Thẻ số liệu trang trí: nền gradient pastel đổi theo `tone`, có
 * hoạ tiết vòng tròn và icon lớn chìm ở góc dưới-phải.
 */
export function DecorStatCard({
  icon,
  label,
  value,
  hint,
  href,
  tone = "blue",
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
  href?: string;
  tone?: DecorTone;
}) {
  const d = DECOR[tone] ?? DECOR.blue;

  const body = (
    <div
      className={`relative flex h-full min-h-[132px] flex-col justify-between overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-br ${d.bg} p-5 shadow-[0_1px_2px_rgb(16_24_40/0.04)] transition`}
    >
      {/* Hoạ tiết chìm: vòng tròn lớn + icon cỡ lớn ở góc dưới-phải */}
      <span
        aria-hidden
        className={`pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full ${d.ring} blur-[2px]`}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute -bottom-6 -right-3 rotate-[-12deg] ${d.glow}`}
      >
        <span className="block h-24 w-24 [&>svg]:h-full [&>svg]:w-full">{icon}</span>
      </span>
      <span
        aria-hidden
        className={`pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full ${d.ring} opacity-60`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
            {label}
          </p>
          <p className={`mt-2 text-3xl font-extrabold leading-none ${d.ink}`}>{value}</p>
        </div>
        <span
          className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-xl shadow-sm ring-1 ring-white/80 ${d.chip}`}
        >
          {icon}
        </span>
      </div>
      {hint && (
        <p className="relative mt-2 text-xs font-medium text-gray-600">{hint}</p>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full rounded-2xl outline-none transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-14px_rgb(16_24_40/0.35)] focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        {body}
      </Link>
    );
  }
  return body;
}
