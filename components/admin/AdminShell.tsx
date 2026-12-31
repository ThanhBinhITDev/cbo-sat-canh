"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  FileText,
  FileCode2,
  Images,
  GalleryHorizontal,
  Palette,
  Stethoscope,
  Users,
  Handshake,
  CircleHelp,
  Mail,
  UserCog,
  UserRound,
  LogOut,
  Menu,
  X,
  Home,
  HardDrive,
  ListChecks,
  ClipboardList,
  Trophy,
  Award,
  IdCard,
  ShieldCheck,
  UserRoundCheck,
  Newspaper,
  Contact,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  ChevronDown,
  BarChart3,
} from "lucide-react";
import Image from "next/image";
import { signOut } from "@/app/admin/actions";
import Breadcrumb from "./Breadcrumb";
import type { Role } from "@/lib/types";
import {
  buildBreadcrumbs,
  isNavActive,
  visibleNav,
} from "@/lib/admin/nav";

const ICONS: Record<string, ReactNode> = {
  "/admin": <LayoutDashboard size={18} />,
  "/admin/phan-tich": <BarChart3 size={18} />,
  "/admin/the-nhan-vien": <IdCard size={18} />,
  "/admin/chuc-vu": <ShieldCheck size={18} />,
  "/admin/dang-ky": <UserRoundCheck size={18} />,
  "/admin/trang-ca-nhan": <Contact size={18} />,
  "/admin/tin-noi-bo": <Newspaper size={18} />,
  "/admin/bai-viet": <FileText size={18} />,
  "/admin/noi-dung": <FileCode2 size={18} />,
  "/admin/anh": <Images size={18} />,
  "/admin/slider": <GalleryHorizontal size={18} />,
  "/admin/giao-dien": <Palette size={18} />,
  "/admin/dich-vu": <Stethoscope size={18} />,
  "/admin/doi-ngu": <Users size={18} />,
  "/admin/doi-tac": <Handshake size={18} />,
  "/admin/cau-hoi": <CircleHelp size={18} />,
  "/admin/newsletter": <Mail size={18} />,
  "/admin/tai-khoan": <UserCog size={18} />,
  "/admin/luu-tru": <HardDrive size={18} />,
  "/admin/viec-cua-toi": <ClipboardList size={18} />,
  "/admin/nhiem-vu": <ListChecks size={18} />,
  "/admin/xep-hang": <Trophy size={18} />,
  "/admin/dong-gop": <Award size={18} />,
  "/admin/huy-chuong": <Award size={18} />,
  "/admin/du-an": <ListChecks size={18} />,
  "/admin/hoat-dong": <ClipboardList size={18} />,
  "/admin/tai-lieu": <FileText size={18} />,
  "/admin/thong-bao": <Mail size={18} />,
  "/admin/bao-cao": <ClipboardList size={18} />,
};

const ROLE_LABELS: Record<Role, string> = {
  admin: "Quản trị viên",
  editor: "Biên tập viên",
  collaborator: "Cộng tác viên",
};

export default function AdminShell({
  children,
  fullName,
  email,
  role,
  avatarUrl,
  logoSquareUrl,
  siteName,
  canManageTasks = false,
}: {
  children: ReactNode;
  fullName: string;
  email: string;
  role: Role;
  avatarUrl?: string | null;
  logoSquareUrl?: string | null;
  siteName?: string;
  canManageTasks?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("cbosc.admin.sidebar") === "1";
    } catch {
      return false;
    }
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const groups = visibleNav(role, { canManage: canManageTasks });
  const crumbs = buildBreadcrumbs(pathname);
  const initial = (fullName || email).slice(0, 1).toUpperCase();

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("cbosc.admin.sidebar", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const avatar = avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
  ) : (
    initial
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div
        className={`flex h-[68px] shrink-0 items-center gap-2.5 border-b border-white/5 px-5 ${
          collapsed ? "justify-center px-0" : ""
        }`}
      >
        <Image
          src={logoSquareUrl || "/images/brand/logo-vong-tron.png"}
          alt=""
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 rounded-lg"
        />
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold leading-tight text-white">
              {siteName || "CBO Sát Cánh"}
            </p>
            <p className="truncate text-xs text-gray-400">Quản trị nội dung</p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-gray-400 hover:bg-white/5 hover:text-white lg:hidden"
          aria-label="Đóng menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Menu */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-color:#374151_transparent]"
        aria-label="Menu quản trị"
      >
        {groups.map((group) => (
          <div key={group.key} className="mb-4">
            {!collapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                {group.label}
              </p>
            )}
            {collapsed && <div className="mx-auto mb-2 h-px w-6 bg-white/10" />}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isNavActive(pathname, item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        collapsed ? "justify-center px-0" : ""
                      } ${
                        active
                          ? "bg-white/10 font-medium text-white"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span
                        className={
                          active
                            ? "text-white"
                            : "text-gray-400 group-hover:text-white"
                        }
                      >
                        {ICONS[item.href] ?? <LayoutDashboard size={18} />}
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div className="my-4 border-t border-white/5" />

        <ul className="space-y-0.5">
          <li>
            <Link
              href="/feed"
              onClick={() => setOpen(false)}
              title={collapsed ? "Nền tảng thành viên" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white ${
                collapsed ? "justify-center px-0" : ""
              }`}
            >
              <Users size={18} />
              {!collapsed && "Nền tảng thành viên"}
            </Link>
          </li>
          <li>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              title={collapsed ? "Xem trang web" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white ${
                collapsed ? "justify-center px-0" : ""
              }`}
            >
              <Home size={18} />
              {!collapsed && "Xem trang web"}
            </Link>
          </li>
        </ul>
      </nav>

      {/* Chân sidebar */}
      <div className="shrink-0 border-t border-white/5 p-3">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-white/10 text-sm font-black text-white">
              {avatar}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="grid h-9 w-9 place-items-center rounded-lg text-red-400 transition hover:bg-red-500/10"
                aria-label="Đăng xuất"
                title="Đăng xuất"
              >
                <LogOut size={18} />
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="mb-2 flex items-center gap-2.5 px-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white/10 text-sm font-black text-white">
                {avatar}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {fullName || email}
                </p>
                <p className="truncate text-xs text-gray-400">
                  {ROLE_LABELS[role]}
                </p>
              </div>
            </div>
            <Link
              href="/admin/ho-so"
              onClick={() => setOpen(false)}
              className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <UserRound size={18} /> Sửa hồ sơ
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut size={18} /> Đăng xuất
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="admin-shell flex min-h-screen bg-gray-50">
      {/* Sidebar desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-gray-200 bg-gray-900 transition-[width] duration-200 lg:block ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        {sidebar}
      </aside>

      {/* Sidebar mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside className="animate-slide-in absolute inset-y-0 left-0 w-72 bg-gray-900 shadow-modal">
            {sidebar}
          </aside>
        </div>
      )}

      {/* Nội dung */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-[margin] duration-200 ${
          collapsed ? "lg:ml-[72px]" : "lg:ml-64"
        }`}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-[68px] items-center gap-3 border-b border-gray-200 bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-gray-200 text-gray-600 lg:hidden"
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>

          <button
            type="button"
            onClick={toggleCollapsed}
            className="hidden h-10 w-10 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 lg:grid"
            aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            title={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
          >
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>

          <Breadcrumb crumbs={crumbs} />

          <div className="ml-auto flex items-center gap-2">
            {/* Chuông thông báo */}
            <Link
              href="/admin/thong-bao"
              aria-label="Thông báo"
              className="relative grid h-10 w-10 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <Bell size={20} />
              <span className="dot-new absolute right-2.5 top-2.5 h-2 w-2 rounded-full ring-2 ring-white" />
            </Link>

            {/* Hồ sơ */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg p-1 pr-2 transition hover:bg-gray-100"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
              >
                <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-blue-600 text-xs font-black text-white">
                  {avatar}
                </span>
                <span className="hidden text-left text-sm sm:block">
                  <span className="block max-w-[140px] truncate font-semibold text-gray-700">
                    {fullName || email}
                  </span>
                  <span className="block text-xs text-gray-500">
                    {ROLE_LABELS[role]}
                  </span>
                </span>
                <ChevronDown
                  size={16}
                  className={`text-gray-400 transition ${profileOpen ? "rotate-180" : ""}`}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
                >
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {fullName || email}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {email}
                    </p>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href="/admin/ho-so"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      role="menuitem"
                    >
                      <UserRound size={16} /> Sửa hồ sơ
                    </Link>
                    <Link
                      href="/"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      role="menuitem"
                    >
                      <Home size={16} /> Xem trang web
                    </Link>
                    <form action={signOut}>
                      <button
                        type="submit"
                        role="menuitem"
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={16} /> Đăng xuất
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
