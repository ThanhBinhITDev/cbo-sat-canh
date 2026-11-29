"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { CardView } from "@/lib/card/model";
import { CARD_SIZES } from "@/lib/card/model";
import { drawCard, readCardTheme, type CardTheme } from "@/lib/card/render";

/** Vẽ thẻ nhân viên lên canvas và hiển thị theo bề rộng khung chứa. */
export default function CardCanvas({
  view,
  logoUrl,
  className = "",
  maxWidth,
}: {
  view: CardView;
  logoUrl?: string | null;
  className?: string;
  /** Giới hạn bề rộng hiển thị (px) để thẻ lớn không chiếm hết cột. */
  maxWidth?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const key = [
    view.profileId,
    view.fullName,
    view.position,
    view.employeeCode,
    view.email,
    view.joinedOn ?? "",
    view.roleLabel,
    view.avatarUrl ?? "",
    view.style,
    view.size,
    view.theme ? `${view.theme.primary}/${view.theme.dark}/${view.theme.accent}/${view.theme.logoUrl ?? ""}` : "",
    view.logoUrl ?? "",
    logoUrl ?? "",
  ].join("|");

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    setReady(false);
    setError(null);

    const run = async () => {
      try {
        // Chờ font chữ sẵn sàng để canvas dùng đúng font — tối đa 1,5s.
        await Promise.race([
          document.fonts?.ready ?? Promise.resolve(),
          new Promise((resolve) => setTimeout(resolve, 1500)),
        ]);
        const theme: CardTheme = readCardTheme();
        await drawCard(canvas, view, theme, logoUrl);
        if (!cancelled) setReady(true);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Không vẽ được thẻ.");
      }
    };
    void run();

    return () => {
      cancelled = true;
    };
    // `key` gộp toàn bộ dữ liệu ảnh hưởng tới hình vẽ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const dims = CARD_SIZES[view.size] ?? CARD_SIZES.standard;

  return (
    <div
      className={`relative mx-auto w-full ${className}`}
      style={{ maxWidth: maxWidth ?? (view.size === "large" ? 320 : 260) }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Thẻ nhân viên của ${view.fullName}`}
        className="block w-full rounded-card border border-line bg-surface shadow-sm"
        style={{ aspectRatio: `${dims.width} / ${dims.height}` }}
      />
      {!ready && !error && (
        <span className="absolute inset-0 grid place-items-center rounded-card bg-muted/60 text-primary">
          <Loader2 size={22} className="animate-spin" />
        </span>
      )}
      {error && (
        <p className="alert-error absolute inset-x-3 bottom-3 !mb-0 text-xs" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}