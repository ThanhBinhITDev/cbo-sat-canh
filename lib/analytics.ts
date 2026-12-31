import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";

/**
 * Chuẩn hoá đường dẫn để nhóm trang động (vd /bai-viet/abc → /bai-viet).
 * Chỉ dùng cho thống kê, không ảnh hưởng routing.
 */
function normalizePath(pathname: string): string {
  const clean = pathname.split("?")[0].split("#")[0] || "/";
  if (clean.length > 100) return clean.slice(0, 100);
  return clean;
}

function isBot(userAgent: string): boolean {
  return /bot|crawl|spider|slurp|facebookexternalhit|zgrab|curl|wget|python-requests|headless/i.test(
    userAgent,
  );
}

/** Hash nhẹ IP + UA thành một mã khách (không lưu IP thô). */
async function visitorKey(ip: string, userAgent: string): Promise<string> {
  const raw = `${ip}|${userAgent}`;
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const hex = Array.from(new Uint8Array(buf))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex;
}

/**
 * Ghi nhận một lượt xem trang. Gọi từ proxy.ts (server) — không bao giờ từ client.
 * Lỗi không được làm hỏng request của khách: luôn nuốt lỗi.
 */
export async function recordPageView(input: {
  pathname: string;
  referrer?: string | null;
  userAgent?: string | null;
  ip?: string | null;
}): Promise<void> {
  if (!isSupabaseConfigured) return;

  try {
    const path = normalizePath(input.pathname);
    if (!path) return;

    const ua = input.userAgent ?? "";
    const ip = input.ip ?? "unknown";
    const visitor = await visitorKey(ip, ua);
    const referrer = input.referrer ? String(input.referrer).slice(0, 400) : "";

    const admin = createAdminClient();
    if (!admin) return;

    // Dùng supabase-js insert trực tiếp; bảng đã bật RLS, service_role bỏ qua RLS.
    const { error } = await admin.from("page_views").insert({
      path,
      referrer: referrer || null,
      is_bot: isBot(ua),
      visitor,
    });
    if (error) {
      // Chưa chạy migration → im lặng để không làm khách thấy lỗi.
      console.warn("[page_views] ghi nhận thất bại:", error.message);
    }
  } catch (err) {
    console.warn("[page_views] lỗi ghi nhận:", (err as Error).message);
  }
}
