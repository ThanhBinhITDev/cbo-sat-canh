"use client";

import { useState } from "react";
import { notify } from "@/lib/swal";
import { FileDown, FileImage, Loader2 } from "lucide-react";
import { cardFileBase, type CardView } from "@/lib/card/model";
import type { CardBackInfo } from "@/lib/card/render";
import {
  buildZip,
  cardBackPngBlob,
  cardPairPdfBlob,
  cardPngBlob,
  downloadBlob,
  readCardTheme,
  type ByteArray,
} from "@/lib/card/render";

export default function CardPairExports({
  view,
  logoUrl,
  backInfo,
}: {
  view: CardView;
  logoUrl?: string | null;
  backInfo: CardBackInfo;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (label: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(label);
    try {
      await fn();
      void notify({
        icon: "success",
        title: "Đã xuất tệp",
        text: label.replace("Đang xuất ", ""),
      });
    } catch (error) {
      void notify({
        icon: "error",
        title: "Không xuất được tệp",
        text: error instanceof Error ? error.message : undefined,
        timer: 5000,
      });
    } finally {
      setBusy(null);
    }
  };

  const pngBytes = async (front: Blob, back: Blob): Promise<ByteArray[]> =>
    Promise.all([front, back].map(async (blob) => new Uint8Array(await blob.arrayBuffer())));

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={Boolean(busy)}
        onClick={() =>
          void run("Đang xuất 2 ảnh", async () => {
            const theme = readCardTheme();
            const base = cardFileBase(view);
            const [front, back] = await Promise.all([
              cardPngBlob(view, theme, logoUrl),
              cardBackPngBlob(view, theme, backInfo),
            ]);
            const files = await pngBytes(front, back);
            downloadBlob(
              buildZip([
                { name: `${base}-mat-truoc.png`, data: files[0]! },
                { name: `${base}-mat-sau.png`, data: files[1]! },
              ]),
              `${base}-2-mat.zip`,
            );
          })
        }
        className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
      >
        {busy === "Đang xuất 2 ảnh" ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <FileImage size={16} />
        )}
        2 ảnh PNG
      </button>
      <button
        type="button"
        disabled={Boolean(busy)}
        onClick={() =>
          void run("Đang xuất PDF 2 mặt", async () => {
            const blob = await cardPairPdfBlob(
              [view],
              readCardTheme(),
              logoUrl ?? null,
              backInfo,
            );
            downloadBlob(blob, `${cardFileBase(view)}-2-mat.pdf`);
          })
        }
        className="btn btn-primary !py-2.5 text-sm disabled:opacity-60"
      >
        {busy === "Đang xuất PDF 2 mặt" ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <FileDown size={16} />
        )}
        PDF 2 mặt
      </button>
    </div>
  );
}
