import { PageHeader, Panel, PanelHead, EmptyState } from "@/components/admin/ui";
import { ErrorState } from "@/components/admin/States";
import { VisitsChart, TopPagesChart } from "@/components/admin/AdminCharts";
import SourcesPanel from "@/components/admin/SourcesPanel";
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
        <MiniStat icon={<Eye size={20} />} label="Hôm nay" value={stats.today} hint="lượt xem" accent="bg-blue-50 text-blue-600" />
        <MiniStat icon={<Users size={20} />} label="Khách hôm nay" value={stats.todayVisitors} hint="khách khác nhau" accent="bg-violet-50 text-violet-600" />
        <MiniStat icon={<TrendingUp size={20} />} label="7 ngày" value={stats.last7} hint="lượt xem" accent="bg-emerald-50 text-emerald-600" />
        <MiniStat icon={<CalendarDays size={20} />} label="30 ngày" value={stats.last30} hint="lượt xem" accent="bg-amber-50 text-amber-600" />
        <MiniStat icon={<Users size={20} />} label="Khách 30 ngày" value={stats.last30Visitors} hint="khách khác nhau" accent="bg-rose-50 text-rose-600" />
        <MiniStat icon={<FileText size={20} />} label="Trang có lượt xem" value={stats.pages} hint="trang được xem" accent="bg-sky-50 text-sky-600" />
        <MiniStat icon={<Globe size={20} />} label="Nguồn truy cập" value={stats.sources.length} hint={`${sourcesTotal} lượt có nguồn`} accent="bg-teal-50 text-teal-600" />
        <MiniStat icon={<TrendingUp size={20} />} label="Trung bình/ngày" value={avgPerDay} hint="lượt xem" accent="bg-indigo-50 text-indigo-600" />
      </div>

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
          <Panel className="h-full">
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

function MiniStat({
  icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  accent: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          <p className="mt-1 text-xs text-gray-500">{hint}</p>
        </div>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${accent}`}>
          {icon}
        </span>
      </div>
    </div>
  );
}
