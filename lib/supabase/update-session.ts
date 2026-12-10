import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  isSupabaseConfigured,
} from "@/lib/env";

/**
 * Cờ bypass đăng nhập chỉ có tác dụng ngoài production. Trên production,
 * `PROBE_NO_AUTH` bị bỏ qua để không thể vô tình tắt xác thực.
 */
const probeEnabled =
  process.env.NODE_ENV !== "production" && process.env.PROBE_NO_AUTH === "1";

/**
 * Làm mới phiên Supabase và bảo vệ /admin/*.
 * Chạy trong proxy.ts (Next.js 16 — thay cho middleware.ts).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  if (!isSupabaseConfigured) {
    if (request.nextUrl.pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { error: "Supabase chưa được cấu hình" },
        { status: 503 },
      );
    }
    if (
      (request.nextUrl.pathname.startsWith("/admin") && !request.nextUrl.pathname.startsWith("/admin/login")) ||
      request.nextUrl.pathname.startsWith("/feed")
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/dang-nhap";
      url.search = "";
      url.searchParams.set("den", request.nextUrl.pathname + request.nextUrl.search);
      return NextResponse.redirect(url);
    }
    return response;
  }

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({
          request: { headers: request.headers },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getUser() vừa làm mới token (giữ cookie sống) vừa xác thực người dùng.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // Trang đăng nhập dùng chung (ngoài khu /admin). Đã đăng nhập thì vào thẳng.
  if (path === "/dang-nhap") {
    if (user) {
      const url = request.nextUrl.clone();
      const den = request.nextUrl.searchParams.get("den") ?? "";
      const ok =
        ((den === "/admin" || den.startsWith("/admin/")) || (den === "/feed" || den.startsWith("/feed/"))) &&
        !den.startsWith("//") &&
        !den.includes("..");
      if (ok) { url.pathname = den; url.search = ""; return NextResponse.redirect(url); }
      url.search = "";
      url.pathname = "/feed";
      return NextResponse.redirect(url);
    }
    return response;
  }

  // Đường dẫn cũ /admin/login → trang đăng nhập chung.
  if (path.startsWith("/admin/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/dang-nhap";
    if (user) {
      url.pathname = "/admin";
      url.search = "";
    }
    return NextResponse.redirect(url);
  }

  // TODO(PROBE): bypass đăng nhập tạm — chỉ hoạt động ngoài production.
  if ((path.startsWith("/admin") || path.startsWith("/feed")) && !user && !probeEnabled) {
    const url = request.nextUrl.clone();
    url.pathname = "/dang-nhap";
    const den = path === "/admin" || path === "/feed" ? path : path;
    url.search = den ? `?den=${encodeURIComponent(den + request.nextUrl.search)}` : (path.startsWith("/admin") && path !== "/admin" ? `?den=${encodeURIComponent(path + request.nextUrl.search)}` : (path.startsWith("/feed") ? `?den=${encodeURIComponent(path + request.nextUrl.search)}` : ""));
    if (path === "/admin" || path === "/feed") url.search = `?den=${encodeURIComponent(path)}`;
    return NextResponse.redirect(url);
  }

  // API quản trị: trả 401 JSON thay vì chuyển hướng trang.
  if (path.startsWith("/api/admin") && !user && !probeEnabled) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  return response;
}
