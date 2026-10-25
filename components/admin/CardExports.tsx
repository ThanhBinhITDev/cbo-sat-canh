"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Download, FileDown, FileImage, Files, Loader2 } from "lucide-react";
import type { CardView } from "@/lib/card/model";
import { cardFileBase } from "@/lib/card/model";
import {
  buildZip,
  cardPdfBlob,
  cardPngBlob,
  downloadBlob,
  readCardTheme,
  type ByteArray,
} from "@/lib/card/render";

type Props = {
  views: CardView[];
  logoUrl?: string | null;
  /** admin: hiện thêm tuỳ chọn xuất gộp / tách rời cho nhiều người. */
  bulk?: boolean;
};

async function pdfBytes(view: CardView, logoUrl?: string | null): Promise<ByteArray> {
  const theme = readCardTheme();
  const blob = await cardPdfBlob([view], theme, logoUrl);
  return new Uint8Array(await blob.arrayBuffer()) as ByteArray;
}

export default function CardExports({ views, logoUrl, bulk = false }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const single = views[0];

  const run = async (label: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(label);
    try {
      await toast.promise(fn(), {
        loading: `${label}...`,
        success: "Đã xuất tệp.",
        error: (e: unknown) => (e instanceof Error ? e.message : "Không xuất được tệp."),
      });
    } catch {
      /* toast đã hiển thị lỗi */
    } finally {
      setBusy(null);
    }
  };

  const exportPng = (view: CardView) =>
    run("Đang xuất PNG", async () => {
      const theme = readCardTheme();
      const blob = await cardPngBlob(view, theme, logoUrl);
      downloadBlob(blob, `${cardFileBase(view)}.png`);
    });

  const exportPdf = (list: CardView[], fileName: string) =>
    run("Đang xuất PDF", async () => {
      const theme = readCardTheme();
      const blob = await cardPdfBlob(list, theme, logoUrl);
      downloadBlob(blob, fileName);
    });

  const exportSeparate = () =>
    run("Đang tách tệp PDF", async () => {
      const files: { name: string; data: ByteArray }[] = [];
      for (const view of views) {
        files.push({ name: `${cardFileBase(view)}.pdf`, data: await pdfBytes(view, logoUrl) });
      }
      downloadBlob(buildZip(files), `the-nhan-vien-${views.length}-tep.zip`);
    });

  return (
    <div className="flex flex-wrap gap-2">
      {!bulk && single && (
        <>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void exportPng(single)}
            className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang xuất PNG" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <FileImage size={16} />
            )}
            Xuất PNG
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void exportPdf([single], `${cardFileBase(single)}.pdf`)}
            className="btn btn-primary !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang xuất PDF" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <FileDown size={16} />
            )}
            Xuất PDF
          </button>
        </>
      )}

      {bulk && views.length > 0 && (
        <>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() =>
              void exportPdf(views, `the-nhan-vien-tat-ca-${views.length}.pdf`)
            }
            className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang xuất PDF" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            Gộp 1 PDF ({views.length})
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void exportSeparate()}
            className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang tách tệp PDF" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Files size={16} />
            )}
            Tách PDF từng người (ZIP)
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() =>
              void run("Đang xuất PNG", async () => {
                const theme = readCardTheme();
                const files: { name: string; data: ByteArray }[] = [];
                for (const view of views) {
                  const blob = await cardPngBlob(view, theme, logoUrl);
                  files.push({
                    name: `${cardFileBase(view)}.png`,
                    data: new Uint8Array(await blob.arrayBuffer()) as ByteArray,
                  });
                }
                downloadBlob(buildZip(files), `the-nhan-vien-${views.length}-png.zip`);
              })
            }
            className="btn btn-ghost !py-2.5 text-sm disabled:opacity-60"
          >
            {busy === "Đang xuất PNG" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <FileImage size={16} />
            )}
            Tách PNG từng người (ZIP)
          </button>
        </>
      )}
    </div>
  );
}