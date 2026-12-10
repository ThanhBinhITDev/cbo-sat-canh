"use client";

import { useState } from "react";

const TABS = [
  { key: "posts", label: "Bài viết" },
  { key: "about", label: "Giới thiệu" },
  { key: "medals", label: "Huy chương" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function ProfileTabs({
  posts,
  about,
  medals,
  counts,
}: {
  posts: React.ReactNode;
  about: React.ReactNode;
  medals: React.ReactNode;
  counts?: { posts?: number; medals?: number };
}) {
  const [tab, setTab] = useState<TabKey>("posts");

  return (
    <div className="rounded-lg bg-white shadow-sm">
      <div className="flex gap-1 border-b border-[#ced0d4] px-2">
        {TABS.map((t) => {
          const active = tab === t.key;
          const count =
            t.key === "posts" ? counts?.posts : t.key === "medals" ? counts?.medals : undefined;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`relative rounded-md px-3 py-3 text-sm font-semibold transition hover:bg-[#f2f2f2] ${
                active ? "text-primary" : "text-[#65676b]"
              }`}
            >
              {t.label}
              {typeof count === "number" && count > 0 ? ` · ${count}` : ""}
              {active && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
      <div className="p-3">
        {tab === "posts" && posts}
        {tab === "about" && about}
        {tab === "medals" && medals}
      </div>
    </div>
  );
}
