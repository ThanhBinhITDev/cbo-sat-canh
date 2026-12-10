"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Download, FileDown, FileImage, Files, Loader2, Printer, Search } from "lucide-react";
import type { CardView } from "@/lib/card/model";
import type { CardSize } from "@/lib/types";
import { cardFileBase, CARD_SIZE_LABELS, CARD_SIZES } from "@/lib/card/model";
import {
  buildZip,
  cardPdfBlob,
  cardPngBlob,
  cardSheetPdfBlob,
  downloadBlob,
  readCardTheme,
  sheetGrid,
  type ByteArray,
} from "@/lib/card/render";

type Mode = "pdf-single" | "pdf-sheet" | "pdf-separate" | "png-separate";

const MODES: { key: Mode; label: string; hint: string; icon: typeof Download }[] = [
  {
    key: "pdf-single",
    label: "Gộp 1 PDF",
    hint: "Mỗi thẻ một trang đúng kích thước thẻ.",
    icon: Download,
  },
  {
    key: "pdf-sheet",
    label: "Dàn trên A4",
    hint: "Tự động xếp thẻ lên trang A4, hết chỗ thì sang trang mới.",
    icon: Printer,
  },
  {
    key: "pdf-separate",
    label: "Tách PDF từng người",
    hint: "Mỗi người một tệp PDF, tải về dạng ZIP.",
    icon: Files,
  },
  {
    key: "png-separate",
    label: "Tách PNG từng người",
    hint: "Mỗi người một ảnh PNG, tải về dạng ZIP.",
    icon: FileImage,
  },
];

export default function CardBulkExport({
  views,
  logoUrl,
}: {
  views: CardView[];
  logoUrl?: string | null;
}) {
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(views.map((v) => v.profileId)),
  );
  const [mode, setMode] = useState<Mode>("pdf-sheet");
  const [sizeMode, setSizeMode] = useState<"auto" | CardSize>("auto");
  const [term, setTerm] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) return views;
    return views.filter(
      (v) =>
        v.fullName.toLowerCase().includes(q) ||
        v.position.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q),
    );
  }, [views, term]);

  const chosen = views.filter((v) => selected.has(v.profileId));
  /** Bản xuất: có thể ép tất cả về một cỡ thẻ để in đồng bộ. */
  const output = sizeMode === "auto" ? chosen : chosen.map((v) => ({ ...v, size: sizeMode }));
  const allFilteredChosen =
    filtered.length > 0 && filtered.every((v) => selected.has(v.profileId));

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredChosen) {
        for (const v of filtered) next.delete(v.profileId);
      } else {
        for (const v of filtered) next.add(v.profileId);
      }
      return next;
    });
  }

  async function exportSelected() {
    if (busy) return;
    if (chosen.length === 0) {
      toast.error("Chọn ít nhất một người để xuất.");
      return;
    }
    const label = MODES.find((m) => m.key === mode)?.label ?? "Đang xuất";
    setBusy(label);
    try {
      await toast.promise(
        (async () => {
          const theme = readCardTheme();
          const count = output.length;
          if (mode === "pdf-single") {
            const blob = await cardPdfBlob(output, theme, logoUrl);
            downloadBlob(blob, `the-nhan-vien-${count}.pdf`);
            return;
          }
          if (mode === "pdf-sheet") {
            const blob = await cardSheetPdfBlob(output, theme, logoUrl);
            downloadBlob(blob, `the-nhan-vien-a4-${count}.pdf`);
            return;
          }
          if (mode === "pdf-separate") {
            const files: { name: string; data: ByteArray }[] = [];
            for (const view of output) {
              const blob = await cardPdfBlob([view], theme, logoUrl);
              files.push({
                name: `${cardFileBase(view)}.pdf`,
                data: new Uint8Array(await blob.arrayBuffer()) as ByteArray,
              });
            }
            downloadBlob(buildZip(files), `the-nhan-vien-${count}-pdf.zip`);
            return;
          }
          const files: { name: string; data: ByteArray }[] = [];
          for (const view of output) {
            const blob = await cardPngBlob(view, theme, logoUrl);
            files.push({
              name: `${cardFileBase(view)}.png`,
              data: new Uint8Array(await blob.arrayBuffer()) as ByteArray,
            });
          }
          downloadBlob(buildZip(files), `the-nhan-vien-${count}-png.zip`);
        })(),
        {
          loading: `${label}...`,
          success: "Đã xuất tệp.",
          error: (e: unknown) => (e instanceof Error ? e.message : "Không xuất được tệp."),
        },
      );
    } catch {
      /* toast đã báo lỗi */
    } finally {
      setBusy(null);
    }
  }

  if (views.length === 0) {
    return (
      <p className="text-sm text-ink/60">
        Chưa có tài khoản đang hoạt động để xuất thẻ.
      </p>
    );
  }

  const sheetHint = (() => {
    const sizes = new Set(output.map((v) => v.size));
    const lines = [...sizes].map((size) => {
      const grid = sheetGrid(size);
      return `${CARD_SIZE_LABELS[size].replace(" (dọc)", "")}: ${grid.perPage} thẻ/trang`;
    });
    return lines.join(" · ");
  })();

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setMode(m.key)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-primary bg-primary/5"
                  : "border-line hover:border-primary/50"
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <Icon size={16} className={active ? "text-primary" : "text-ink/50"} />
                {m.label}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-ink/60">{m.hint}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40"
          />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Tìm theo tên, chức vụ, email..."
            className="input pl-9"
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-ink/60">
          Cỡ thẻ
          <select
            value={sizeMode}
            onChange={(e) => setSizeMode(e.target.value as "auto" | CardSize)}
            className="select !w-auto !py-2 text-xs"
          >
            <option value="auto">Theo cấu hình từng thẻ</option>
            {(Object.keys(CARD_SIZES) as CardSize[]).map((s) => (
              <option key={s} value={s}>
                {CARD_SIZE_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={toggleAll} className="btn btn-ghost text-sm">
          {allFilteredChosen ? "Bỏ chọn tất cả" : "Chọn tất cả"}
        </button>
        <span className="rounded-lg bg-muted px-3 py-2 text-xs font-bold text-ink/60">
          Đã chọn {chosen.length}/{views.length}
        </span>
        <button
          type="button"
          onClick={() => void exportSelected()}
          disabled={Boolean(busy) || chosen.length === 0}
          className="btn btn-primary text-sm disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
          {busy ?? "Xuất thẻ đã chọn"}
        </button>
      </div>

      {mode === "pdf-sheet" && (
        <p className="text-xs text-ink/60">
          Khổ A4 210 × 297 mm · thẻ giữ đúng kích thước, không kéo giãn · góc vuông + khung cắt · {sheetHint || "—"}
        </p>
      )}

      <div className="max-h-[360px] overflow-y-auto rounded-xl border border-line">
        <ul className="divide-y divide-line">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-ink/60">
              Không tìm thấy thành viên phù hợp.
            </li>
          ) : (
            filtered.map((v) => {
              const checked = selected.has(v.profileId);
              return (
                <li key={v.profileId}>
                  <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-muted/60">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(v.profileId)}
                      className="h-4 w-4 accent-[var(--brand-primary)]"
                    />
                    {v.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.avatarUrl}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-black text-primary">
                        {v.fullName.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{v.fullName}</span>
                      <span className="block truncate text-xs text-ink/50">
                        {v.position} · {v.employeeCode}
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] text-ink/45">
                      {CARD_SIZE_LABELS[v.size].replace(" (dọc)", "")}
                    </span>
                  </label>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
