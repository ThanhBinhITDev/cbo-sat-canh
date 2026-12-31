import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { QuotaUsage } from "@/lib/admin/quota";
import type {
  ContactMessage,
  HeroSlide,
  Media,
  Newsletter,
  Partner,
  PartnerGroup,
  Post,
  Profile,
  Service,
  TeamMember,
} from "@/lib/types";

export type AdminError = { ok: false; message: string; detail?: string };

/** Kết quả truy vấn danh sách. `rows` luôn là mảng. */
export type AdminResult<T> = { ok: true; rows: T[] } | AdminError;

/** Kết quả truy vấn 1 giá trị (thống kê...). */
export type AdminValue<T> = { ok: true; value: T } | AdminError;

export const NOT_CONFIGURED: AdminError = {
  ok: false,
  message: "Chưa cấu hình Supabase cho dự án này.",
  detail:
    "Tạo file .env.local với NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY rồi chạy lại.",
};

function failWith(message: string, hint?: string): AdminError {
  return { ok: false, message, detail: hint };
}

const failValue = failWith;

async function select<T>(table: string, order?: { col: string; asc?: boolean }) {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED as AdminResult<T>;

  let query = supabase.from(table).select("*");
  if (order) query = query.order(order.col, { ascending: order.asc ?? true });

  const { data, error } = await query;
  if (error) return failWith(`Không đọc được bảng "${table}".`, error.message);

  return { ok: true as const, rows: (data ?? []) as T[] };
}

/* ------------------------------------------------------------------ *
 * Bài viết
 * ------------------------------------------------------------------ */

export type AdminPostRow = Post & { author_name?: string | null };

export async function getPostsAdmin(): Promise<AdminResult<AdminPostRow>> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("posts")
    .select("*, profiles(full_name)")
    .order("updated_at", { ascending: false });

  if (error) return failWith("Không đọc được bảng posts.", error.message);

  const rows = (
    (data ?? []) as (Post & { profiles: { full_name: string } | null })[]
  ).map((row) => ({ ...row, author_name: row.profiles?.full_name ?? null }));

  return { ok: true, rows };
}

export async function getPostAdmin(id: string) {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  return (data as Post) ?? null;
}

/* ------------------------------------------------------------------ */

export const getServicesAdmin = () => select<Service>("services", { col: "sort_order" });
export const getPartnersAdmin = () => select<Partner>("partners", { col: "sort_order" });
export const getHeroSlidesAdmin = () => select<HeroSlide>("hero_slides", { col: "sort_order" });
export const getPartnerGroupsAdmin = () =>
  select<PartnerGroup>("partner_groups", { col: "sort_order" });
export const getTeamAdmin = () => select<TeamMember>("team_members", { col: "sort_order" });
export const getMediaAdmin = () => select<Media>("media", { col: "created_at", asc: false });
/** Danh sách câu hỏi đang hoạt động (loại row đã xoá mềm). */
export async function getContactsAdmin(): Promise<AdminResult<ContactMessage>> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) return failWith("Không đọc được danh sách câu hỏi.", error.message);
  return { ok: true as const, rows: (data ?? []) as ContactMessage[] };
}

/** Thùng rác: câu hỏi đã xoá mềm (deleted_at khác null), mới nhất trước. */
export async function getDeletedContactsAdmin(): Promise<AdminResult<ContactMessage>> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  // Purge tự động: câu hỏi ở thùng rác quá 7 ngày sẽ bị xoá vĩnh viễn.
  await purgeExpiredContactMessages(supabase);

  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .not("deleted_at", "is", null)
    .order("deleted_at", { ascending: false });

  if (error) return failWith("Không đọc được thùng rác câu hỏi.", error.message);
  return { ok: true as const, rows: (data ?? []) as ContactMessage[] };
}

/** Số ngày lưu lịch sử trong thùng rác trước khi xoá vĩnh viễn. */
export const TRASH_RETENTION_DAYS = 7;

/** Xoá vĩnh viễn các câu hỏi đã ở thùng rác quá hạn. Best-effort, nuốt lỗi. */
async function purgeExpiredContactMessages(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  if (!supabase) return;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - TRASH_RETENTION_DAYS);
  await supabase
    .from("contact_messages")
    .delete()
    .not("deleted_at", "is", null)
    .lt("deleted_at", cutoff.toISOString());
}
export const getNewslettersAdmin = () =>
  select<Newsletter>("newsletters", { col: "created_at", asc: false });
export const getProfilesAdmin = () => select<Profile>("profiles", { col: "created_at" });

/** Đọc 1 hồ sơ theo id (RLS admin). value = null khi không tìm thấy. */
export async function getProfileAdmin(
  id: string,
): Promise<AdminValue<Profile | null>> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) return failWith("Không đọc được hồ sơ.", error.message);
  return { ok: true, value: (data as Profile | null) ?? null };
}

/* ------------------------------------------------------------------ *
 * Thống kê dashboard
 * ------------------------------------------------------------------ */

export type DashboardStats = {
  newMessages: number;
  totalMessages: number;
  published: number;
  drafts: number;
  subscribers: number;
};

export async function getDashboardStats(): Promise<AdminValue<DashboardStats>> {
  const supabase = await createClient();
  if (!supabase) return failValue(NOT_CONFIGURED.message, NOT_CONFIGURED.detail);

  const [messages, posts, subs] = await Promise.all([
    supabase.from("contact_messages").select("id, status").is("deleted_at", null),
    supabase.from("posts").select("id, status"),
    supabase.from("newsletters").select("id, is_active"),
  ]);

  if (messages.error || posts.error || subs.error) {
    return failValue(
      "Không tải được số liệu thống kê.",
      messages.error?.message ?? posts.error?.message ?? subs.error?.message ?? "",
    );
  }

  const postRows = (posts.data ?? []) as { status: string }[];
  const msgRows = (messages.data ?? []) as { status: string }[];
  const subRows = (subs.data ?? []) as { is_active: boolean }[];

  return {
    ok: true,
    value: {
      newMessages: msgRows.filter((r) => r.status === "new").length,
      totalMessages: msgRows.length,
      published: postRows.filter((r) => r.status === "published").length,
      drafts: postRows.filter((r) => r.status === "draft").length,
      subscribers: subRows.filter((r) => r.is_active).length,
    },
  };
}

export async function getLatestMessages(
  limit = 5,
): Promise<AdminResult<ContactMessage>> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;

  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return failWith("Không đọc được câu hỏi liên hệ.", error.message);
  return { ok: true, rows: (data ?? []) as ContactMessage[] };
}

/** Cảnh báo khi bảng còn thiếu (chưa chạy migration). */
export async function checkTables(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const required = [
    "posts",
    "services",
    "partners",
    "partner_groups",
    "team_members",
    "site_settings",
    "card_requests",
  ];
  const missing: string[] = [];

  for (const table of required) {
    // site_settings dùng PK "key" chứ không có cột id → đừng select("id")
    const { error } = await supabase.from(table).select("*").limit(1);
    if (error && /does not exist|schema cache|relation/i.test(error.message)) {
      missing.push(table);
    }
  }

  return missing.length
    ? `Bảng chưa tồn tại hoặc chưa exposed qua Data API (chạy migration rồi NOTIFY pgrst, 'reload schema'): ${missing.join(", ")}`
    : null;
}

/* ------------------------------------------------------------------ *
 * Biểu đồ & lối tắt
 * ------------------------------------------------------------------ */

/** Số câu hỏi theo ngày, 14 ngày gần nhất (index 0 = hôm nay - 13). */
export async function getMessagesPerDay(): Promise<AdminValue<number[]>> {
  const supabase = await createClient();
  if (!supabase) return failValue(NOT_CONFIGURED.message, NOT_CONFIGURED.detail);

  const { data, error } = await supabase
    .from("contact_messages")
    .select("created_at")
    .is("deleted_at", null);

  if (error)
    return failValue("Không tải được biểu đồ câu hỏi.", error.message);

  const days: string[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() - 13);
  for (let i = 0; i < 14; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate(),
      ).padStart(2, "0")}`,
    );
  }

  const counts = new Array(14).fill(0) as number[];
  for (const row of (data ?? []) as { created_at: string }[]) {
    const d = new Date(row.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
    const idx = days.indexOf(key);
    if (idx >= 0) counts[idx] += 1;
  }

  return { ok: true, value: counts };
}

/* ------------------------------------------------------------------ *
 * Lượt truy cập (page_views)
 * ------------------------------------------------------------------ */

export type PageViewDay = { day: string; views: number; visitors: number };
export type PageViewTop = { path: string; views: number };

export type PageViewSource = { key: string; label: string; views: number };

export type PageViewStats = {
  today: number;
  todayVisitors: number;
  last7: number;
  last7Visitors: number;
  last30: number;
  last30Visitors: number;
  pages: number;
  sourcesCount: number;
  daily: PageViewDay[];
  top: PageViewTop[];
  sources: PageViewSource[];
};

export async function getPageViewStats(): Promise<AdminValue<PageViewStats>> {
  if (!isSupabaseConfigured) {
    return failValue(NOT_CONFIGURED.message, NOT_CONFIGURED.detail);
  }
  const supabase = await createClient();
  if (!supabase) return failValue(NOT_CONFIGURED.message, NOT_CONFIGURED.detail);

  const { data, error } = await supabase.rpc("page_view_stats");
  if (error) {
    if (
      error.code === "42501" ||
      /forbidden|permission denied/i.test(error.message)
    ) {
      return failValue("Bạn không có quyền xem thống kê truy cập.", error.message);
    }
    return failValue("Không tải được thống kê lượt truy cập.", error.message);
  }

  const raw = (data ?? {}) as Partial<PageViewStats>;
  return {
    ok: true,
    value: {
      today: Number(raw.today ?? 0),
      todayVisitors: Number(raw.todayVisitors ?? 0),
      last7: Number(raw.last7 ?? 0),
      last7Visitors: Number(raw.last7Visitors ?? 0),
      last30: Number(raw.last30 ?? 0),
      last30Visitors: Number(raw.last30Visitors ?? 0),
      pages: Number(raw.pages ?? 0),
      sourcesCount: Number(raw.sourcesCount ?? 0),
      daily: Array.isArray(raw.daily) ? raw.daily : [],
      top: Array.isArray(raw.top) ? raw.top : [],
      sources: Array.isArray(raw.sources) ? raw.sources : [],
    },
  };
}

export type LinkCounts = {
  newMessages: number;
  posts: number;
  services: number;
  team: number;
};

export async function getLinkCounts(): Promise<AdminValue<LinkCounts>> {
  const supabase = await createClient();
  if (!supabase) return failValue(NOT_CONFIGURED.message, NOT_CONFIGURED.detail);

  const [messages, posts, services, team] = await Promise.all([
    supabase.from("contact_messages").select("id, status").is("deleted_at", null),
    supabase.from("posts").select("id"),
    supabase.from("services").select("id"),
    supabase.from("team_members").select("id"),
  ]);

  if (messages.error || posts.error || services.error || team.error) {
    return failValue(
      "Không tải được số liệu lối tắt.",
      messages.error?.message ??
        posts.error?.message ??
        services.error?.message ??
        team.error?.message ??
        "",
    );
  }

  return {
    ok: true,
    value: {
      newMessages: ((messages.data ?? []) as { status: string }[]).filter(
        (r) => r.status === "new",
      ).length,
      posts: (posts.data ?? []).length,
      services: (services.data ?? []).length,
      team: (team.data ?? []).length,
    },
  };
}

/* ------------------------------------------------------------------ *
 * Dung lượng Supabase (thẻ trên Dashboard)
 * ------------------------------------------------------------------ */

export type SupabaseUsage = {
  databaseBytes: number;
  storageBytes: number;
  fileCount: number;
  tables: { name: string; bytes: number }[];
};

/**
 * Nhóm dung lượng qua RPC `admin_usage_stats` (SECURITY DEFINER, chỉ admin).
 * - `null`: không phải admin / chưa cấu hình → caller ẩn thẻ.
 * - Lỗi khác (vd. chưa chạy migration) → AdminError hiện trong thẻ.
 */
export async function getSupabaseUsage(): Promise<
  AdminValue<SupabaseUsage> | null
> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase.rpc("admin_usage_stats");
  if (error) {
    // Lỗi quyền của hàm (raise exception 'forbidden', errcode 42501)
    // → không phải admin, ẩn thẻ thay vì báo lỗi.
    if (
      error.code === "42501" ||
      /forbidden|permission denied/i.test(error.message)
    ) {
      return null;
    }
    return failValue("Không tải được dung lượng Supabase.", error.message);
  }

  const raw = data as {
    database_bytes?: number;
    storage_bytes?: number;
    file_count?: number;
    tables?: { name: string; bytes: number }[];
  };

  return {
    ok: true,
    value: {
      databaseBytes: Number(raw.database_bytes ?? 0),
      storageBytes: Number(raw.storage_bytes ?? 0),
      fileCount: Number(raw.file_count ?? 0),
      tables: Array.isArray(raw.tables) ? raw.tables : [],
    },
  };
}

/**
 * Trạng thái hạn mức qua RPC `quota_status` (SECURITY DEFINER, mọi staff) —
 * dùng cho banner cảnh báo và khóa ghi (khác `getSupabaseUsage` là admin-only).
 * - `null`: không phải staff / chưa cấu hình.
 * - Lỗi khác → AdminError.
 */
export async function getQuotaStatus(): Promise<
  AdminValue<QuotaUsage> | null
> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase.rpc("quota_status");
  if (error) {
    if (
      error.code === "42501" ||
      /forbidden|permission denied/i.test(error.message)
    ) {
      return null;
    }
    return failValue("Không tải được trạng thái dung lượng.", error.message);
  }

  const raw = data as { database_bytes?: number; storage_bytes?: number };
  return {
    ok: true,
    value: {
      databaseBytes: Number(raw.database_bytes ?? 0),
      storageBytes: Number(raw.storage_bytes ?? 0),
    },
  };
}
