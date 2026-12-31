import Link from "next/link";
import {
  MessageSquare,
  Users,
  CircleHelp,
  FileText,
  Stethoscope,
  Images,
  UserCog,
  Database,
  HardDrive,
  Eye,
  TrendingUp,
  MousePointerClick,
  FileText as FileTextIcon,
} from "lucide-react";
import { Flash, PageHeader, Panel, PanelHead, EmptyState } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import GuideBanner from "@/components/admin/GuideBanner";
import {
  VisitsChart,
  QuestionsChart,
  PostsDonut,
  TopPagesChart,
  } from "@/components/admin/AdminCharts";
import SourcesPanel from "@/components/admin/SourcesPanel";
import {
  checkTables,
  getDashboardStats,
  getLatestMessages,
  getLinkCounts,
  getMessagesPerDay,
  getPageViewStats,
  getSupabaseUsage,
  type SupabaseUsage,
  type AdminValue,
} from "@/lib/admin/data";
import {
  FREE_DB_QUOTA,
  FREE_STORAGE_QUOTA,
  QUOTA_WARN_PCT,
} from "@/lib/admin/quota";
import { SERVICE_OPTIONS } from "@/lib/types";
import { formatTime, formatBytes } from "@/lib/format";

const SERVICE_LABELS = Object.fromEntries(
  SERVICE_OPTIONS.map((o) => [o.value, o.label]),
);

const GUIDE_BULLETS = [
  "Bấm vào thẻ số liệu để mở trang chi tiết tương ứng.",
  "Chấm xanh cạnh tên là câu hỏi mới chưa xử lý.",
  "Số liệu và biểu đồ chỉ cập nhật khi tải lại trang, không tự làm mới.",
  "Lượt truy cập tính theo ngày giờ Việt Nam và không tính trình thu thập dữ liệu (bot).",
];

export default async function AdminDashboard({
  searchParams,
}: PageProps<"/admin">) {
  const sp = await searchParams;
  const [stats, latest, tableWarning, perDay, pageViews, linkCounts, usage] =
    await Promise.all([
      getDashboardStats(),
      getLatestMessages(5),
      checkTables(),
      getMessagesPerDay(),
      getPageViewStats(),
      getLinkCounts(),
      getSupabaseUsage(),
    ]);

  const views = pageViews.ok ? pageViews.value : null;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Tổng quan"
        description="Theo dõi lượt truy cập, câu hỏi mới, bài viết và người đăng ký nhận tin."
        className=""
      />
      <Flash
        flash={typeof sp.flash === "string" ? sp.flash : undefined}
        error={typeof sp.err === "string" ? sp.err : undefined}
      />

      {tableWarning && (
        <p className="alert-error" role="alert">
          {tableWarning}
        </p>
      )}

      <GuideBanner
        bullets={GUIDE_BULLETS}
        note="Bài nháp chưa hiển thị trên trang web; bấm Xuất bản để đăng."
      />

      {!stats.ok ? (
        <ErrorState message={stats.message} detail={stats.detail} />
      ) : (
        <>
          {/* 4 thẻ KPI */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Eye size={20} />}
              label="Lượt truy cập hôm nay"
              value={views ? views.today : 0}
              hint={views ? `${views.todayVisitors} khách` : "Chưa có dữ liệu"}
              href="/admin/phan-tich"
              accent="bg-blue-50 text-blue-600"
            />
            <StatCard
              icon={<TrendingUp size={20} />}
              label="Lượt truy cập 7 ngày"
              value={views ? views.last7 : 0}
              hint={views ? `${views.last30} trong 30 ngày` : "Chưa có dữ liệu"}
              href="/admin/phan-tich"
              accent="bg-violet-50 text-violet-600"
            />
            <StatCard
              icon={<MessageSquare size={20} />}
              label="Câu hỏi mới"
              value={stats.value.newMessages}
              hint={`${stats.value.totalMessages} câu hỏi đã nhận`}
              href="/admin/cau-hoi"
              accent="bg-amber-50 text-amber-600"
            />
            <StatCard
              icon={<Users size={20} />}
              label="Người đăng ký nhận tin"
              value={stats.value.subscribers}
              hint="Đang hoạt động"
              href="/admin/newsletter"
              accent="bg-emerald-50 text-emerald-600"
            />
            <StatCard
              icon={<FileText size={20} />}
              label="Bài đã xuất bản"
              value={stats.value.published}
              hint={`${stats.value.drafts} bản nháp`}
              href="/admin/bai-viet"
              accent="bg-sky-50 text-sky-600"
            />
            <StatCard
              icon={<FileTextIcon size={20} />}
              label="Bài nháp"
              value={stats.value.drafts}
              hint="Chưa hiển thị trên web"
              href="/admin/bai-viet"
              accent="bg-orange-50 text-orange-600"
            />
            <StatCard
              icon={<MousePointerClick size={20} />}
              label="Khách 30 ngày"
              value={views ? views.last30Visitors : 0}
              hint={views ? `${views.pages} trang được xem` : "Chưa có dữ liệu"}
              href="/admin/phan-tich"
              accent="bg-rose-50 text-rose-600"
            />
          </div>

          {/* Biểu đồ lớn: truy cập + cơ cấu bài viết */}
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <Panel>
                <PanelHead
                  title="Lượt truy cập"
                  subtitle={views ? "30 ngày gần nhất" : "Chưa có dữ liệu — hãy chạy migration page_views"}
                  action={
                    <Link
                      href="/admin/phan-tich"
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      Chi tiết →
                    </Link>
                  }
                />
                <div className="p-4">
                  {views && views.daily.length > 0 ? (
                    <VisitsChart data={views.daily} />
                  ) : (
                    <EmptyState
                      title="Chưa có lượt truy cập"
                      description="Khi khách mở trang, lượt xem sẽ được ghi nhận tự động tại đây."
                    />
                  )}
                </div>
              </Panel>
            </div>
            <Panel>
              <PanelHead title="Bài viết" subtitle="Đã xuất bản và bản nháp" />
              <div className="p-4">
                <PostsDonut
                  data={[
                    { name: "Đã xuất bản", value: stats.value.published },
                    { name: "Bản nháp", value: stats.value.drafts },
                  ]}
                />
              </div>
            </Panel>
          </div>

          {/* Biểu đồ hàng 2: câu hỏi theo ngày + top trang */}
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel>
              <PanelHead
                title="Câu hỏi theo ngày"
                subtitle="14 ngày gần nhất"
              />
              <div className="p-4">
                <QuestionsChart
                  data={(perDay.ok ? perDay.value : new Array(14).fill(0)).map(
                    (count, i) => {
                      const d = new Date();
                      d.setDate(d.getDate() - 13 + i);
                      return {
                        day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
                        count,
                      };
                    },
                  )}
                />
              </div>
            </Panel>

            <Panel>
              <PanelHead
                title="Trang xem nhiều"
                subtitle="30 ngày gần nhất"
              />
              <div className="p-4">
                {views && views.top.length > 0 ? (
                  <TopPagesChart data={views.top} />
                ) : (
                  <EmptyState
                    title="Chưa có dữ liệu trang"
                    description="Top trang xem nhiều sẽ xuất hiện khi khách truy cập."
                  />
                )}
              </div>
            </Panel>
          </div>

          {/* Biểu đồ hàng 3: nguồn khách */}
          <Panel>
            <PanelHead
              title="Khách đến từ đâu"
              subtitle="Nguồn truy cập 30 ngày gần nhất"
            />
            <div className="p-4">
              {views && views.sources.length > 0 ? (
                <SourcesPanel data={views.sources} />
              ) : (
                <EmptyState
                  title="Chưa có dữ liệu nguồn"
                  description="Nguồn truy cập sẽ hiện khi khách tới từ Google, Facebook, Zalo…"
                />
              )}
            </div>
          </Panel>

          <UsagePanel usage={usage} />

          {/* Câu hỏi mới nhất */}
          <Panel>
            <PanelHead
              title="Câu hỏi mới nhất"
              subtitle="5 câu hỏi gần nhất từ biểu mẫu liên hệ"
              action={
                <Link
                  href="/admin/cau-hoi"
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Xem tất cả →
                </Link>
              }
            />
            {!latest.ok ? (
              <ErrorState message={latest.message} detail={latest.detail} />
            ) : latest.rows.length === 0 ? (
              <EmptyState
                title="Chưa có câu hỏi nào"
                description="Câu hỏi từ trang Liên hệ sẽ xuất hiện tại đây."
              />
            ) : (
              <div className="tbl-scroll tbl-msg">
                <table className="table-admin">
                  <thead>
                    <tr>
                      <th>Tên</th>
                      <th>Số điện thoại</th>
                      <th className="col-aux">Dịch vụ quan tâm</th>
                      <th className="col-aux">Thời gian</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latest.rows.map((m) => (
                      <tr key={m.id}>
                        <td className="font-semibold">
                          <span className="flex items-center gap-2">
                            {m.status === "new" && (
                              <span className="dot-new h-2 w-2 shrink-0 rounded-full" />
                            )}
                            {m.name}
                          </span>
                        </td>
                        <td>
                          <a
                            href={`tel:${m.phone.replace(/\D/g, "")}`}
                            className="font-semibold text-primary hover:underline"
                          >
                            {m.phone}
                          </a>
                        </td>
                        <td className="col-aux text-ink/80">
                          {SERVICE_LABELS[m.service_interest ?? ""] ??
                            m.service_interest ??
                            "—"}
                        </td>
                        <td className="col-aux whitespace-nowrap text-ink/80">
                          {formatTime(m.created_at)}
                        </td>
                        <td>
                          <StatusBadge status={m.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <LinksCard counts={linkCounts.ok ? linkCounts.value : null} />
        </>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
  href,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  href: string;
  accent: string;
}) {
  return (
    <Link
      href={href}
      className="card block p-5 transition hover:border-gray-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          <p className="mt-1 text-xs text-gray-500">{hint}</p>
        </div>
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${accent}`}
        >
          {icon}
        </span>
      </div>
    </Link>
  );
}

function LinksCard({
  counts,
}: {
  counts: { newMessages: number; posts: number; services: number; team: number } | null;
}) {
  const tiles: {
    icon: React.ReactNode;
    label: string;
    href: string;
    count: number | null;
  }[] = [
    { icon: <CircleHelp size={16} />, label: "Câu hỏi mới", href: "/admin/cau-hoi", count: counts?.newMessages ?? 0 },
    { icon: <FileText size={16} />, label: "Bài viết", href: "/admin/bai-viet", count: counts?.posts ?? 0 },
    { icon: <Stethoscope size={16} />, label: "Dịch vụ", href: "/admin/dich-vu", count: counts?.services ?? 0 },
    { icon: <Users size={16} />, label: "Đội ngũ", href: "/admin/doi-ngu", count: counts?.team ?? 0 },
    { icon: <Images size={16} />, label: "Quản lý ảnh", href: "/admin/anh", count: null },
    { icon: <UserCog size={16} />, label: "Tài khoản", href: "/admin/tai-khoan", count: null },
  ];

  return (
    <Panel>
      <PanelHead title="Lối tắt" />
      <div className="grid gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => (
          <Link
            key={tile.label}
            href={tile.href}
            className="rounded-xl border border-gray-200 p-3 transition hover:border-primary/40 hover:bg-primary/5"
          >
            <span className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
              {tile.icon}
            </span>
            <span className="block text-xs font-semibold leading-tight text-gray-700">
              {tile.label}
            </span>
            {tile.count !== null && (
              <span className="mt-0.5 block text-xs text-gray-500">
                {tile.count}
              </span>
            )}
          </Link>
        ))}
      </div>
    </Panel>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; label: string }> = {
    new: { cls: "badge-green", label: "Mới" },
    replied: { cls: "badge-blue", label: "Đã trả lời" },
    archived: { cls: "badge-gray", label: "Đã lưu trữ" },
  };
  const item = map[status] ?? { cls: "badge-gray", label: status };
  return <span className={`badge ${item.cls}`}>{item.label}</span>;
}

function UsagePanel({
  usage,
}: {
  usage: AdminValue<SupabaseUsage> | null;
}) {
  if (usage === null) return null;

  if (!usage.ok) {
    return (
      <Panel>
        <PanelHead
          title="Dung lượng Supabase"
          subtitle="Không tải được số liệu"
        />
        <div className="p-5">
          <p className="alert-error" role="alert">
            {usage.message}
            {usage.detail ? ` (${usage.detail})` : ""}
          </p>
        </div>
      </Panel>
    );
  }

  const { databaseBytes, storageBytes, fileCount, tables } = usage.value;

  return (
    <Panel>
      <PanelHead
        title="Dung lượng Supabase"
        subtitle="Gói Free · tải lại trang để cập nhật"
      />
      <div className="grid gap-6 p-5 sm:grid-cols-2">
        <UsageBar
          icon={<Database size={15} />}
          label="Cơ sở dữ liệu"
          used={databaseBytes}
          quota={FREE_DB_QUOTA}
          hint={
            tables.length
              ? `Bảng lớn nhất: ${tables
                  .map((t) => `${t.name} · ${formatBytes(t.bytes)}`)
                  .join(" · ")}`
              : undefined
          }
        />
        <UsageBar
          icon={<HardDrive size={15} />}
          label="File Storage"
          used={storageBytes}
          quota={FREE_STORAGE_QUOTA}
          hint={fileCount === 0 ? "Chưa có tệp nào" : `${fileCount} tệp`}
        />
      </div>
      <p className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500">
        Gói Free chuyển read-only khi Database vượt 500 MB. Lưu lượng mạng
        (egress) xem ở Supabase Dashboard → Usage.
      </p>
    </Panel>
  );
}

function UsageBar({
  icon,
  label,
  used,
  quota,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  used: number;
  quota: number;
  hint?: string;
}) {
  const pct = Math.min(100, (used / quota) * 100);
  const danger = pct >= QUOTA_WARN_PCT;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
          <span className="text-primary">{icon}</span>
          {label}
        </span>
        <span
          className={`text-sm font-bold ${danger ? "text-red-600" : "text-gray-900"}`}
        >
          {formatBytes(used)}{" "}
          <span className="font-medium text-gray-500">/ {formatBytes(quota)}</span>
        </span>
      </div>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-100"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`h-full rounded-full transition-all ${danger ? "bg-red-500" : "bg-primary"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-start justify-between gap-3 text-xs">
        <span className={`shrink-0 ${danger ? "font-bold text-red-600" : "text-gray-500"}`}>
          {pct.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%
        </span>
        {hint && (
          <span className="min-w-0 truncate text-right text-gray-500">{hint}</span>
        )}
      </div>
    </div>
  );
}
