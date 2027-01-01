"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import { useState } from "react";
import { FALLBACK_LOGO_SQUARE } from "@/lib/brand";
import {
  Home,
  UsersRound,
  UserRound,
  IdCard,
  Medal,
  Trophy,
  ClipboardList,
  Newspaper,
  FileText,
  Calendar,
  FolderOpen,
  Bell,
  Shield,
  LogOut,
  Menu,
  X,
  Search,
  Settings,
} from "lucide-react";

const NAV = [
  { href: "/feed", label: "Bảng tin", icon: Home },
  { href: "/feed/thanh-vien", label: "Thành viên", icon: UsersRound },
  { href: "/feed/ho-so", label: "Trang cá nhân", icon: UserRound },
  { href: "/feed/the", label: "Thẻ nhân viên", icon: IdCard },
  { href: "/feed/huy-chuong", label: "Huy chương", icon: Medal },
  { href: "/feed/xep-hang", label: "Xếp hạng", icon: Trophy },
  { href: "/feed/viec-cua-toi", label: "Việc của tôi", icon: ClipboardList },
  { href: "/feed/tin-noi-bo", label: "Tin nội bộ", icon: Newspaper },
  { href: "/feed/tai-lieu", label: "Tài liệu", icon: FileText },
  { href: "/feed/hoat-dong", label: "Hoạt động", icon: Calendar },
  { href: "/feed/du-an", label: "Dự án", icon: FolderOpen },
  { href: "/feed/thong-bao", label: "Thông báo", icon: Bell },
];

function isActive(pathname: string, href: string) {
  if (href === "/feed") return pathname === "/feed";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function FeedShell({
  children,
  fullName,
  email,
  role,
  avatarUrl,
  logoSquareUrl,
  siteName,
}: {
  children: React.ReactNode;
  fullName?: string | null;
  email?: string;
  role?: string;
  avatarUrl?: string | null;
  logoSquareUrl?: string | null;
  siteName?: string;
}) {
  const orgName = (siteName || "").trim() || "Tổ chức dựa vào cộng đồng CBO Sát Cánh";
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const name = fullName || email || "Thành viên";
  const initial = name.slice(0, 1).toUpperCase();
  const isAdmin = role === "admin";

  const avatar = (
    <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        initial
      )}
    </span>
  );

  return (
    <div className="feed-shell min-h-screen overflow-x-hidden bg-[#f0f2f5]">
      <header className="sticky top-0 z-40 border-b border-[#dddfe2] bg-white">
        <div className="mx-auto flex h-14 w-full max-w-[1320px] items-center gap-2 px-3 sm:px-4">
          <Link href="/feed" className="flex min-w-0 items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-[#dddfe2]">
              <img
                src={logoSquareUrl || FALLBACK_LOGO_SQUARE}
                alt={`Logo ${orgName}`}
                className="h-full w-full object-contain p-0.5"
              />
            </span>
            <span className="hidden truncate text-lg font-bold text-[#050505] sm:inline">
              {orgName}
            </span>
          </Link>

          <Link
            href="/feed/thanh-vien"
            className="ml-1 hidden h-9 w-9 place-items-center rounded-full bg-[#f0f2f5] text-[#65676b] hover:bg-[#e4e6eb] sm:grid"
            aria-label="Tìm thành viên"
          >
            <Search size={17} />
          </Link>

          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/feed/ho-so"
              className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-[#f2f2f2]"
            >
              {avatar}
              <span className="hidden max-w-[160px] truncate text-sm font-semibold text-[#050505] md:inline">
                {name}
              </span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden h-9 items-center gap-1.5 rounded-full bg-[#f0f2f5] px-3 text-sm font-semibold text-[#050505] hover:bg-[#e4e6eb] sm:flex"
              >
                <Shield size={16} /> Quản trị
              </Link>
            )}
            <form action={signOut}>
              <button
                type="submit"
                className="grid h-9 w-9 place-items-center rounded-full bg-[#f0f2f5] text-[#050505] hover:bg-[#e4e6eb]"
                aria-label="Đăng xuất"
              >
                <LogOut size={17} />
              </button>
            </form>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-full bg-[#f0f2f5] text-[#050505] hover:bg-[#e4e6eb] lg:hidden"
              aria-label="Mở menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1320px] justify-center gap-4 px-2 pb-16 pt-4 sm:px-4">
        <aside className="sticky top-[72px] hidden h-[calc(100vh-88px)] w-[260px] shrink-0 overflow-y-auto pb-4 lg:block xl:w-[280px]">
          <Link
            href="/feed/ho-so"
            className="mb-2 flex items-center gap-3 rounded-lg bg-white p-2 shadow-sm hover:bg-[#f7f8fa]"
          >
            {avatar}
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-[#050505]">{name}</span>
              <span className="block truncate text-xs text-[#65676b]">Xem trang cá nhân</span>
            </span>
          </Link>

          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mb-0.5 flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-[#e4e6eb] ${
                  active ? "bg-[#e7f3ff] font-semibold text-primary-dark" : "text-[#050505]"
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                    active ? "bg-primary/10 text-primary" : "bg-[#e4e6eb] text-[#050505]"
                  }`}
                >
                  <Icon size={18} />
                </span>
                <span className="truncate text-sm">{item.label}</span>
              </Link>
            );
          })}

          <div className="my-2 border-t border-[#ced0d4]" />
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-[#050505] hover:bg-[#e4e6eb]"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e4e6eb]">
              <Home size={18} />
            </span>
            Về trang web
          </Link>
        </aside>

        <main className="w-full min-w-0 max-w-[680px] flex-1">{children}</main>

        <aside className="sticky top-[72px] hidden h-[calc(100vh-88px)] w-[280px] shrink-0 overflow-y-auto pb-4 xl:block">
          <div className="mb-3 rounded-lg bg-white p-3 shadow-sm">
            <p className="mb-2 text-sm font-semibold text-[#65676b]">Lối tắt</p>
            <div className="space-y-0.5 text-sm">
              <Link href="/feed/thanh-vien" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#f2f2f2]">
                <UsersRound size={16} className="text-primary" /> Tìm thành viên
              </Link>
              <Link href="/feed/huy-chuong" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#f2f2f2]">
                <Medal size={16} className="text-primary" /> Thành tích
              </Link>
              <Link href="/feed/viec-cua-toi" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#f2f2f2]">
                <ClipboardList size={16} className="text-primary" /> Nhiệm vụ
              </Link>
              <Link href="/feed/ho-so/chinh-sua" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#f2f2f2]">
                <Settings size={16} className="text-primary" /> Chỉnh sửa hồ sơ
              </Link>
            </div>
          </div>
          <div className="rounded-lg bg-white p-3 shadow-sm">
            <p className="mb-2 text-sm font-semibold text-[#65676b]">Cộng đồng {orgName}</p>
            <p className="text-xs leading-relaxed text-[#65676b]">
              Kết nối, chia sẻ và cập nhật hoạt động nội bộ của tổ chức.
            </p>
          </div>
        </aside>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 flex h-full w-[300px] max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-[#ced0d4] px-3">
              <span className="font-semibold">Menu</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#f2f2f2]"
                aria-label="Đóng menu"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`mb-0.5 flex items-center gap-3 rounded-lg px-2 py-2 ${
                      active ? "bg-[#e7f3ff] font-semibold text-primary-dark" : "text-[#050505]"
                    }`}
                  >
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-full ${
                        active ? "bg-primary/10 text-primary" : "bg-[#e4e6eb]"
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
