"use client";

import { useState } from "react";
import {
  SourcesChart,
  SourcesColumns,
  SourcesDonut,
} from "@/components/admin/AdminCharts";

type Source = { key: string; label: string; views: number };

const VIEWS = [
  { id: "donut", label: "Vòng tròn" },
  { id: "columns", label: "Cột dọc" },
  { id: "bar", label: "Cột ngang" },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

/** Nguồn khách: 3 kiểu biểu đồ, chiều cao cố định cho khớp panel bên cạnh. */
export default function SourcesPanel({ data }: { data: Source[] }) {
  const [view, setView] = useState<ViewId>("donut");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-100 px-4 py-2">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(v.id)}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
              view === v.id
                ? "bg-primary/10 text-primary-dark"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 items-center overflow-y-auto p-4">
        {view === "donut" && <SourcesDonut data={data} />}
        {view === "columns" && <SourcesColumns data={data} />}
        {view === "bar" && <SourcesChart data={data} />}
      </div>
    </div>
  );
}
