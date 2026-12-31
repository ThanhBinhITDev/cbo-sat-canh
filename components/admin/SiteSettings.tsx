"use client";

import { useState } from "react";
import { Building2, Save } from "lucide-react";
import type { FormEvent } from "react";
import { saveSite } from "@/lib/admin/actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";
import type { SiteInfo } from "@/lib/site";

type Props = { initial: SiteInfo };

export default function SiteSettings({ initial }: Props) {
  const [name, setName] = useState(initial.name);

  return (
    <form
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void submitWithToast(new FormData(e.currentTarget), saveSite, {
          loading: "Đang lưu tên tổ chức...",
        });
      }}
      className="card p-5"
    >
      <div className="mb-1 flex items-center gap-2">
        <Building2 size={18} className="text-primary" />
        <h2 className="text-base font-bold">Tên tổ chức</h2>
      </div>
      <p className="mb-5 text-xs text-ink/60">
        Tên hiển thị trên toàn website: tiêu đề trang, thư viện ảnh, chân trang, thông báo,
        nội dung mặc định và tiêu đề SEO. Đổi một lần là áp dụng mọi nơi.
      </p>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">Tên tổ chức</span>
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          placeholder="Tổ chức dựa vào cộng đồng CBO Sát Cánh"
          className="input"
        />
      </label>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <button type="submit" className="btn btn-primary py-2.5 text-sm">
          <Save size={17} /> Lưu tên tổ chức
        </button>
        <button
          type="button"
          onClick={() => setName("Tổ chức dựa vào cộng đồng CBO Sát Cánh")}
          className="btn btn-ghost py-2.5 text-sm"
        >
          Đặt lại mặc định
        </button>
      </div>
    </form>
  );
}
