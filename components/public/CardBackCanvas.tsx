"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { CardBackInfo } from "@/lib/card/render";
import { drawCardBack, readCardTheme } from "@/lib/card/render";
import { CARD_SIZES, type CardView } from "@/lib/card/model";

export default function CardBackCanvas({
  view,
  info,
  maxWidth,
}: {
  view: CardView;
  info: CardBackInfo;
  maxWidth?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const key = [
    view.profileId,
    view.fullName,
    view.style,
    view.size,
    view.theme ? `${view.theme.primary}/${view.theme.dark}/${view.theme.accent}` : "",
    view.logoUrl ?? "",
    info.qrUrl,
    info.logoUrl ?? "",
    (info.hotline ?? []).join(","),
    info.email ?? "",
    info.fanpage ?? "",
    info.address ?? "",
  ].join("|");

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    setReady(false);
    setError(null);
    const run = async () => {
      try {
        await Promise.race([
          document.fonts?.ready ?? Promise.resolve(),
          new Promise((resolve) => setTimeout(resolve, 1500)),
        ]);
        await drawCardBack(canvas, view, readCardTheme(), info);
        if (!cancelled) setReady(true);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Không vẽ được mặt sau.");
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const dims = CARD_SIZES[view.size] ?? CARD_SIZES.standard;

  return (
    <div
      className="relative mx-auto w-full"
      style={{ maxWidth: maxWidth ?? (view.size === "large" ? 320 : 260) }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Mặt sau thẻ của ${view.fullName}`}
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
