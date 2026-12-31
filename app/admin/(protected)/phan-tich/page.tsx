import { PageHeader, Panel, PanelHead, EmptyState } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import { VisitsChart, TopPagesChart } from "@/components/admin/AdminCharts";
import SourcesPanel from "@/components/admin/SourcesPanel";
import SourceCards from "@/components/admin/SourceCards";
import { DecorStatCard } from "@/components/admin/StatCard";
import { getPageViewStats } from "@/lib/admin/data";
import { Eye, Users, TrendingUp, CalendarDays, FileText, Globe } from "lucide-react";

export const metadata = { title: "Phân tích truy cập" };

export default async function PageViewAnalytics() {
  const result = await getPageViewStats();

  if (!result.ok) {
    return (
      <div className="grid gap-5">
        <PageHeader title="Phân tích truy cập" description="Lượt xem trang công khai của website." />
        <ErrorState message={result.message} detail={result.detail} />
      </div>
    );
  }

  const stats = result.value;
  const daily = stats.daily;

  const avgPerDay =
    daily.length > 0
      ? Math.round(daily.reduce((s, d) => s + d.views, 0) / daily.length)
      : 0;
  const sourcesTotal = (stats.sources ?? []).reduce((a, s) => a + s.views, 0);
  const peak = daily.reduce(
    (best, d) => (d.views > best.views ? d : best),
    { day: "", views: 0, visitors: 0 },
  );

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Phân tích truy cập"
        description="Lượt xem trang công khai, không tính trang quản trị, API hay tệp tĩnh."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DecorStatCard icon={<Eye size={20} />} label="Hôm nay" value={stats.today} hint="lượt xem" tone="blue" href="/admin/phan-tich" />
        <DecorStatCard icon={<Users size={20} />} label="Khách hôm nay" value={stats.todayVisitors} hint="khách khác nhau" tone="violet" href="/admin/phan-tich" />
        <DecorStatCard icon={<TrendingUp size={20} />} label="7 ngày" value={stats.last7} hint="lượt xem" tone="green" href="/admin/phan-tich" />
        <DecorStatCard icon={<CalendarDays size={20} />} label="30 ngày" value={stats.last30} hint="lượt xem" tone="yellow" href="/admin/phan-tich" />
        <DecorStatCard icon={<Users size={20} />} label="Khách 30 ngày" value={stats.last30Visitors} hint="khách khác nhau" tone="red" href="/admin/phan-tich" />
        <DecorStatCard icon={<FileText size={20} />} label="Trang có lượt xem" value={stats.pages} hint="trang được xem" tone="teal" href="/admin/phan-tich" />
        <DecorStatCard icon={<Globe size={20} />} label="Nguồn truy cập" value={stats.sources.length} hint={`${sourcesTotal} lượt có nguồn`} tone="indigo" href="/admin/phan-tich" />
        <DecorStatCard icon={<TrendingUp size={20} />} label="Trung bình/ngày" value={avgPerDay} hint="lượt xem" tone="pink" href="/admin/phan-tich" />
      </div>

      {stats.sources.length > 0 && (
        <Panel>
          <PanelHead
            title="Khách truy cập từ đâu"
            subtitle="Từng nguồn một thẻ — 30 ngày gần nhất"
          />
          <div className="p-4">
            <SourceCards data={stats.sources} />
          </div>
        </Panel>
      )}

      <div className="grid items-stretch gap-4 xl:grid-cols-5">
        <div className="h-full xl:col-span-3">
          <Panel className="h-full">
            <PanelHead title="Lượt truy cập theo ngày" subtitle="30 ngày gần nhất" />
            <div className="p-4">
              {daily.length > 0 ? (
                <VisitsChart data={daily} />
              ) : (
                <EmptyState
                  title="Chưa có lượt truy cập"
                  description="Lượt xem sẽ được ghi nhận tự động khi khách mở trang."
                />
              )}
            </div>
          </Panel>
        </div>

        <div className="h-full xl:col-span-2">
          <Panel className="flex h-full flex-col">
            <PanelHead
              title="Khách đến từ đâu"
              subtitle="Nguồn truy cập 30 ngày gần nhất"
            />
            {stats.sources.length > 0 ? (
              <SourcesPanel data={stats.sources} />
            ) : (
              <div className="p-4">
                <EmptyState
                  title="Chưa có dữ liệu nguồn"
                  description="Nguồn truy cập sẽ hiện khi khách tới từ Google, Facebook, Zalo…"
                />
              </div>
            )}
          </Panel>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Panel>
            <PanelHead title="Trang xem nhiều" subtitle="30 ngày gần nhất" />
            <div className="p-4">
              {stats.top.length > 0 ? (
                <TopPagesChart data={stats.top} />
              ) : (
                <EmptyState
                  title="Chưa có dữ liệu"
                  description="Bảng xếp hạng trang sẽ xuất hiện khi có lượt truy cập."
                />
              )}
            </div>
          </Panel>
        </div>
        <Panel>
          <PanelHead title="Tóm tắt" subtitle="30 ngày" />
          <ul className="space-y-3 p-5 text-sm">
            <li className="flex items-center justify-between gap-3">
              <span className="text-gray-500">Trung bình mỗi ngày</span>
              <span className="font-bold text-gray-900">{avgPerDay} lượt</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="text-gray-500">Ngày cao nhất</span>
              <span className="font-bold text-gray-900">
                {peak.views} lượt
                {peak.day ? ` · ${peak.day.split("-").reverse().join("/")}` : ""}
              </span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="text-gray-500">Số trang trong top</span>
              <span className="font-bold text-gray-900">{stats.top.length}</span>
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
