"use client";

import { useEffect } from "react";

/**
 * Gắn nghiêng nhẹ theo con trỏ + vệt sáng cho mọi thẻ `.card` trên trang
 * công khai (trừ trong `.admin-shell` và `.feed-shell`).
 * CSS đọc class `.card-tilt` để áp transform; không đổi cấu trúc DOM.
 *
 * Tắt trên màn hình hẹp (<=540px) và khi người dùng bật giảm chuyển động.
 */
export default function CardFx() {
  useEffect(() => {
    // Gán tông pastel theo thứ tự xuất hiện (trừ admin/feed) nếu thẻ chưa có data-tone.
    const TONES = ["blue", "violet", "green", "yellow"];
    const paint = () => {
      document.querySelectorAll<HTMLElement>(".card").forEach((el, i) => {
        if (el.closest(".admin-shell, .feed-shell")) return;
        if (!el.dataset.tone) el.dataset.tone = TONES[i % TONES.length];
      });
    };
    paint();
    const mo = new MutationObserver(paint);
    mo.observe(document.body, { childList: true, subtree: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(max-width: 540px)").matches;
    if (reduce || touch) return () => mo.disconnect();

    let active: HTMLElement | null = null;

    const clear = (el: HTMLElement | null) => {
      if (!el) return;
      el.classList.remove("card-tilt");
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const hit = (e.target as Element | null)?.closest<HTMLElement>(".card");
      const card =
        hit && !hit.closest(".admin-shell, .feed-shell") ? hit : null;

      if (active && active !== card) {
        clear(active);
        active = null;
      }
      if (!card) return;

      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      card.style.setProperty("--rx", ((0.5 - py) * 6).toFixed(2) + "deg");
      card.style.setProperty("--ry", ((px - 0.5) * 7).toFixed(2) + "deg");
      card.classList.add("card-tilt");
      active = card;
    };

    const onLeave = () => {
      clear(active);
      active = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      mo.disconnect();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      clear(active);
    };
  }, []);

  return null;
}
