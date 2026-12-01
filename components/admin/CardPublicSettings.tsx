"use client";

import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { Toggle } from "@/components/admin/ui";
import { saveCardPublicSettings } from "@/lib/admin/actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";

export default function CardPublicSettings({ initial }: { initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);

  return (
    <form
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void submitWithToast(new FormData(e.currentTarget), saveCardPublicSettings, {
          loading: "Đang lưu trạng thái trang tạo thẻ...",
        });
      }}
      className="card grid gap-4 p-5"
    >
      <Toggle
        name="enabled"
        checked={enabled}
        onChange={setEnabled}
        label="Cho phép tạo thẻ công khai"
        hint="Bật để khách truy cập /tao-the (gửi thẻ) và /gui-the chuyển hướng về đó. Tắt để ngưng nhận yêu cầu."
        icon={<Sparkles size={16} aria-hidden />}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="max-w-xl text-xs leading-relaxed text-ink/55">
          Trạng thái này áp dụng ngay cho mọi người. Trang quản trị &quot;In thẻ &amp; duyệt
          đơn&quot; vẫn hoạt động bình thường để xử lý các thẻ đã gửi trước đó.
        </p>
        <button type="submit" className="btn btn-primary !py-2.5 text-sm">
          Lưu trạng thái
        </button>
      </div>
    </form>
  );
}
