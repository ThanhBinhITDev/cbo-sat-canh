"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = [
  "#279cd7",
  "#1c4592",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
];

function fmtDay(day: string): string {
  // day: YYYY-MM-DD → dd/MM
  const [, m, d] = day.split("-");
  return `${d}/${m}`;
}

/** Nhãn thân thiện cho đường dẫn: "/" → "Trang chủ". */
function prettyPath(path: string): string {
  if (path === "/") return "Trang chủ";
  if (path === "/tin-tuc") return "Tin tức";
  if (path === "/lien-he") return "Liên hệ";
  if (path === "/dang-ky") return "Đăng ký";
  if (path === "/gui-the") return "Gửi thẻ";
  if (path === "/tao-the") return "Tạo thẻ";
  if (path.startsWith("/tin-tuc/")) return `Bài: ${path.slice("/tin-tuc/".length)}`;
  return path;
}

const tooltipStyle = {
  borderRadius: 10,
  border: "1px solid #e5e7eb",
  fontSize: 12,
  boxShadow: "0 8px 24px -8px rgb(16 24 40 / 0.18)",
} as const;

/** Biểu đồ đường + vùng: lượt truy cập theo ngày. */
export function VisitsChart({
  data,
}: {
  data: { day: string; views: number; visitors: number }[];
}) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#279cd7" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#279cd7" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey="day"
            tickFormatter={fmtDay}
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            minTickGap={20}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            width={40}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(v) => fmtDay(String(v))}
          />
          <Area
            type="monotone"
            dataKey="views"
            name="Lượt xem"
            stroke="#279cd7"
            strokeWidth={2}
            fill="url(#viewsFill)"
          />
          <Line
            type="monotone"
            dataKey="visitors"
            name="Khách"
            stroke="#1c4592"
            strokeWidth={2}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Cột: câu hỏi theo ngày. */
export function QuestionsChart({ data }: { data: { day: string; count: number }[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey="day"
            tickFormatter={fmtDay}
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            minTickGap={20}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            width={40}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(v) => fmtDay(String(v))}
          />
          <Bar dataKey="count" name="Câu hỏi" fill="#279cd7" radius={[6, 6, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Vòng: cơ cấu bài viết (xuất bản / nháp). */
export function PostsDonut({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="relative h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={90}
            paddingAngle={2}
            stroke="#fff"
            strokeWidth={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            formatter={(value) => (
              <span style={{ fontSize: 12, color: "#374151" }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-10">
        <span className="text-2xl font-extrabold text-primary-dark">{total}</span>
        <span className="text-[11px] text-gray-500">bài viết</span>
      </div>
    </div>
  );
}

/** Cột ngang: top trang xem nhiều. */
export function TopPagesChart({
  data,
}: {
  data: { path: string; views: number }[];
}) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data.map((d) => ({ ...d, label: prettyPath(d.path) }))}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={150}
            tick={{ fontSize: 11, fill: "#374151" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (String(v).length > 18 ? `${String(v).slice(0, 17)}…` : String(v))}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="views" name="Lượt xem" fill="#1c4592" radius={[0, 6, 6, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
