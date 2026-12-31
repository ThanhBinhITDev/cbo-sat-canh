import { after } from "next/server";
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/update-session";
import { recordPageView } from "@/lib/analytics";

/**
 * Next.js 16: `middleware` đã đổi tên thành `proxy`.
 * Chạy cho mọi request để làm mới phiên Supabase và bảo vệ /admin/*.
 * Đồng thời ghi nhận lượt truy cập trang công khai (page_views).
 */

/** Chỉ ghi nhận trang khách xem thật: GET, không phải prefetch, không nội bộ. */
function shouldTrack(request: NextRequest): boolean {
  if (request.method !== "GET") return false;
  if (request.headers.get("next-router-prefetch")) return false;
  if (request.headers.get("purpose") === "prefetch") return false;
  if (request.headers.get("sec-purpose")?.includes("prefetch")) return false;

  const path = request.nextUrl.pathname;
  if (path.startsWith("/admin")) return false;
  if (path.startsWith("/api")) return false;
  if (path.startsWith("/dang-nhap")) return false;
  if (path.startsWith("/_next")) return false;
  if (path === "/favicon.ico" || path === "/robots.txt" || path === "/sitemap.xml") {
    return false;
  }
  // File tĩnh có đuôi → không tính.
  if (/\.[a-z0-9]{2,5}$/i.test(path)) return false;

  // Chỉ ghi trang HTML (RSC request có header này → cùng một lượt xem, bỏ qua).
  if (request.headers.get("rsc")) return false;

  return true;
}

export async function proxy(request: NextRequest) {
  const response = await updateSession(request);

  if (shouldTrack(request)) {
    const pathname = request.nextUrl.pathname;
    const referrer = request.headers.get("referer");
    const userAgent = request.headers.get("user-agent");
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    // Không chặn phản hồi: ghi sau khi response gửi đi.
    after(() =>
      recordPageView({ pathname, referrer, userAgent, ip }).catch(() => {}),
    );
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Bỏ qua ảnh tĩnh, favicon, api (xử lý riêng), và sitemap/robots.
     */
    "/((?!_next/static|_next/image|favicon.ico|images/|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
