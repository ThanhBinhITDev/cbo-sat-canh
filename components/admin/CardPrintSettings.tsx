"use client";

import { useState, type FormEvent } from "react";
import { Printer } from "lucide-react";
import { saveCardPrintSettings } from "@/lib/admin/actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";
import { CARD_SIZE_LABELS } from "@/lib/card/model";
import type { CardPrintSettings } from "@/lib/card/config";
import type { CardSize } from "@/lib/types";

export default function CardPrintSettings({ initial }: { initial: CardPrintSettings }) {
  const [size, setSize] = useState<CardSize>(initial.size);

  return (
    <form
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void submitWithToast(new FormData(e.currentTarget), saveCardPrintSettings, {
          loading: "Đang lưu cài đặt in thẻ...",
        });
      }}
      className="card grid gap-4 p-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
    >
      <label className="field">
        <span className="field-label">Kích thước thẻ in (áp dụng toàn hệ thống)</span>
        <select
          name="size"
          value={size}
          onChange={(e) => setSize(e.target.value as CardSize)}
          className="select"
        >
          {(Object.keys(CARD_SIZE_LABELS) as CardSize[]).map((value) => (
            <option key={value} value={value}>
              {CARD_SIZE_LABELS[value]}
            </option>
          ))}
        </select>
        <span className="hint">Mọi thẻ tạo mới và bản in A4 dùng chung cỡ này.</span>
      </label>
      <label className="field">
        <span className="field-label">Lề trang A4 (mm)</span>
        <input
          name="marginMm"
          type="number"
          min={0}
          max={30}
          step={0.5}
          defaultValue={initial.marginMm}
          className="input"
        />
      </label>
      <label className="field">
        <span className="field-label">Khoảng cách giữa thẻ (mm)</span>
        <input
          name="gapMm"
          type="number"
          min={0}
          max={15}
          step={0.5}
          defaultValue={initial.gapMm}
          className="input"
        />
      </label>
      <button type="submit" className="btn btn-primary !py-3">
        <Printer size={16} aria-hidden /> Lưu cài đặt in
      </button>
    </form>
  );
}
