"use client";

import { useEffect, useRef } from "react";
import { CalendarDays, HeartPulse, Users, Gem } from "lucide-react";
import type { ReactNode } from "react";

export type AboutStat = { value: string; label: string };

type Tone = "blue" | "violet" | "green" | "yellow";

const TONES: Tone[] = ["blue", "violet", "green", "yellow"];

const ICONS = [CalendarDays, HeartPulse, Users, Gem] as const;

/**
 * 4 thẻ số liệu khối Giới thiệu — trang trí kiểu DecorStatCard của admin:
 * nền pastel, vòng tròn mờ, icon chìm góc dưới-phải, chip icon góc trên-phải.
 * Thêm hiệu ứng 3D nhẹ: nghiêng theo con trỏ, vệt sáng, chữ/chip trượt so le,
 * lật mở so le khi vào trang. Trên mobile bỏ nghiêng, chỉ giữ lật mở.
 */
export default function AboutStats({ stats }: { stats: AboutStat[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(max-width: 540px)").matches;
    const cards = Array.from(wrap.querySelectorAll<HTMLElement>(".about-stat-card"));

    const onEnd = (e: AnimationEvent) => {
      const el = e.currentTarget as HTMLElement;
      el.style.opacity = "1";
      el.style.animation = "none";
    };
    cards.forEach((c) => c.addEventListener("animationend", onEnd));

    const cleanups: (() => void)[] = [];
    if (!reduce && !touch) {
      for (const card of cards) {
        const move = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 12).toFixed(2)}deg) rotateY(${((px - 0.5) * 14).toFixed(2)}deg) translateY(-6px)`;
          card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
          card.style.setProperty("--sx", ((px - 0.5) * 8).toFixed(2));
          card.style.setProperty("--sy", ((py - 0.5) * 6).toFixed(2));
        };
        const leave = () => {
          card.style.transform = "";
          card.style.removeProperty("--sx");
          card.style.removeProperty("--sy");
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      }
    }

    return () => {
      cards.forEach((c) => c.removeEventListener("animationend", onEnd));
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="grid grid-cols-2 gap-4"
      aria-label="Số liệu về tổ chức"
    >
      {stats.map((stat, i) => {
        const tone = TONES[i % TONES.length];
        const Icon: (props: { size?: number; className?: string }) => ReactNode =
          ICONS[i % ICONS.length];
        return (
          <article
            key={stat.label}
            className={`about-stat-card about-stat-${tone}`}
            style={{ ["--i" as string]: i }}
          >
            <span className="about-stat-ring1" aria-hidden />
            <span className="about-stat-ring2" aria-hidden />
            <span className="about-stat-ghost" aria-hidden>
              <Icon />
            </span>
            <span className="about-stat-sheen" aria-hidden />
            <div className="about-stat-top">
              <div className="min-w-0">
                <p className="about-stat-lbl">{stat.label}</p>
                <p className="about-stat-val">{stat.value}</p>
              </div>
              <span className="about-stat-chip" aria-hidden>
                <Icon />
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}
