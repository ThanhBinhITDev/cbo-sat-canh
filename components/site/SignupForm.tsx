"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff, IdCard, Loader2, Send } from "lucide-react";
import { submitAccountRequest } from "@/lib/admin/account-request-actions";

type State = { ok: boolean; message?: string } | null;

export default function SignupForm() {
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<State>(null);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    setState(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      setState(await submitAccountRequest(null, formData));
    });
  };

  if (state?.ok) {
    return (
      <div className="card px-6 py-12 text-center">
        <CheckCircle2 size={52} className="mx-auto mb-4 text-emerald-500" />
        <h2 className="text-lg font-extrabold">Đã gửi đơn đăng ký</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">{state.message}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/" className="btn btn-ghost px-4 py-2.5 text-sm">
            Về trang chủ
          </Link>
          <Link href="/dang-nhap" className="btn btn-primary px-4 py-2.5 text-sm">
            <IdCard size={16} /> Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6">
      {state?.ok === false && state.message && (
        <p className="alert-error" role="alert">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {state.message}
        </p>
      )}

      <label className="field">
        <span className="field-label">
          Họ và tên <span className="text-red-600">*</span>
        </span>
        <input
          name="full_name"
          required
          maxLength={150}
          autoComplete="name"
          className="input"
          placeholder="Nguyễn Văn A"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span className="field-label">
            Email <span className="text-red-600">*</span>
          </span>
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            className="input"
            placeholder="ban@email.com"
          />
        </label>

        <label className="field">
          <span className="field-label">
            Số điện thoại <span className="text-red-600">*</span>
          </span>
          <input
            name="phone"
            type="tel"
            required
            maxLength={20}
            inputMode="tel"
            autoComplete="tel"
            className="input"
            placeholder="09xx xxx xxx"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span className="field-label">
            Mật khẩu <span className="text-red-600">*</span>
          </span>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              className="input !pr-11"
              placeholder="Từ 8 ký tự, có chữ và số"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink/50 transition hover:text-primary"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        <label className="field">
          <span className="field-label">
            Nhập lại mật khẩu <span className="text-red-600">*</span>
          </span>
          <input
            name="confirm"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            className="input"
            placeholder="Nhập lại mật khẩu"
          />
        </label>
      </div>

      <p className="rounded-xl bg-muted px-3 py-2 text-xs leading-relaxed text-ink/65">
        Mật khẩu do bạn tự đặt và được mã hoá khi lưu. Sau khi quản trị viên
        duyệt, bạn đăng nhập bằng email và mật khẩu này — không cần chờ cấp mật khẩu.
      </p>

      <label className="field">
        <span className="field-label">Giới thiệu / kinh nghiệm</span>
        <textarea
          name="message"
          rows={4}
          maxLength={1000}
          className="textarea"
          placeholder="Bạn muốn tham gia lĩnh vực nào, có kinh nghiệm gì..."
        />
      </label>

      {/* Honeypot — ẩn với người dùng, bot thường điền */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="flex items-start gap-2.5 rounded-xl border border-line bg-surface px-3 py-3 text-xs leading-relaxed text-ink/70">
        <input
          name="consent"
          type="checkbox"
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-[color:var(--brand-primary)]"
        />
        <span>
          Tôi đã đọc và đồng ý với{" "}
          <Link
            href="/chinh-sach-bao-mat"
            target="_blank"
            className="font-bold text-primary underline"
          >
            Chính sách bảo mật
          </Link>{" "}
          và{" "}
          <Link
            href="/dieu-khoan"
            target="_blank"
            className="font-bold text-primary underline"
          >
            Điều khoản sử dụng
          </Link>
          . <span className="text-red-500">*</span>
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full !py-3 text-sm disabled:opacity-60"
      >
        {pending ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
        {pending ? "Đang gửi..." : "Gửi đơn đăng ký"}
      </button>

      <p className="text-center text-xs text-ink/60">
        Đã có tài khoản?{" "}
        <Link href="/dang-nhap" className="font-bold text-primary hover:underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
