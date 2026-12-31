"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, ShieldAlert, ArrowLeft, LogIn } from "lucide-react";
import { signIn } from "@/app/admin/actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";

/** Chỉ cho phép quay lại đường dẫn nội bộ. */
function safeRedirect(value?: string | null) {
  if (!value) return "/feed";
  const path = value.trim();
  const internal = path === "/admin" || path.startsWith("/admin/") || path === "/feed" || path.startsWith("/feed/");
  if (!internal || path.startsWith("//") || path.includes("..") || /[\s]/.test(path)) {
    return "/feed";
  }
  return path;
}

const DEFAULT_ORG = "Tổ chức dựa vào cộng đồng CBO Sát Cánh";

export default function LoginPanel({
  logoSquareUrl,
  redirectTo,
  siteName,
}: {
  logoSquareUrl?: string | null;
  /** Trang sẽ mở sau khi đăng nhập (mặc định /admin). */
  redirectTo?: string | null;
  /** Tên tổ chức lấy từ cấu hình admin. */
  siteName?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<{ error?: string } | null>(null);
  const target = safeRedirect(redirectTo);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await submitWithToast(formData, signIn, { loading: "Đang đăng nhập..." });
      if (result.ok) {
        const redirectTo = result.redirectTo || target;
        router.replace(redirectTo);
      } else setState({ error: result.message });
    });
  };

  return (
    <main className="grid min-h-screen place-items-center bg-muted px-5 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60 transition hover:text-primary"
        >
          <ArrowLeft size={16} /> Về trang chủ
        </Link>

        <div className="card overflow-hidden p-0">
          <div
            className="flex items-center gap-3 px-7 py-6 text-white"
            style={{
              background: "linear-gradient(120deg, var(--brand-dark), var(--brand-primary))",
            }}
          >
            <Image
              src={logoSquareUrl || "/images/brand/logo-vong-tron.png"}
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 rounded-xl bg-white/95 p-1"
            />
            <div>
              <p className="text-lg font-extrabold leading-tight">
                {siteName || DEFAULT_ORG}
              </p>
              <p className="text-xs text-white/80">Khu vực nội bộ</p>
            </div>
          </div>

          <div className="p-7">
            <h1 className="text-xl font-bold">Đăng nhập</h1>
            <p className="mb-6 mt-1 text-sm text-ink/65">
              Dùng chung cho quản trị viên, biên tập viên và cộng tác viên.
            </p>

            <form onSubmit={onSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">
                  Email hoặc tên đăng nhập
                </span>
                <input
                  name="email"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="ban@email.com hoặc TenDangNhap"
                  className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-primary"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Mật khẩu</span>
                <input
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-primary"
                />
              </label>

              {state?.error && (
                <p
                  className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                  role="alert"
                >
                  <ShieldAlert size={17} className="mt-0.5 shrink-0" />
                  {state.error}
                </p>
              )}

              <button
                type="submit"
                disabled={pending}
                className="btn btn-primary w-full disabled:opacity-60"
              >
                {pending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <LogIn size={18} />
                )}
                {pending ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>
            </form>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-ink/50">
          Quên mật khẩu? Liên hệ quản trị viên để được đặt lại.
        </p>

        <p className="mt-2 text-center text-xs text-ink/60">
          Chưa có tài khoản?{" "}
          <Link href="/dang-ky" className="font-bold text-primary hover:underline">
            Gửi đơn đăng ký tham gia
          </Link>
        </p>
      </div>
    </main>
  );
}
