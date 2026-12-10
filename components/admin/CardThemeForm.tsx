"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2 } from "lucide-react";
import { deleteCardTheme, saveCardTheme } from "@/lib/admin/card-theme-actions";
import CardLogoPicker from "@/components/admin/CardLogoPicker";
import type { CardTheme, PositionGroup } from "@/lib/types";

function toInputColor(v: string) {
  return /^#[0-9A-Fa-f]{6}$/.test(v) ? v.toUpperCase() : "#000000";
}

export default function CardThemeForm({
  theme,
  groups,
  assignedGroupIds = [],
}: {
  theme?: CardTheme | null;
  groups: PositionGroup[];
  assignedGroupIds?: string[];
}) {
  const router = useRouter();
  const [logoUrl, setLogoUrl] = useState<string | null>(theme?.logo_url ?? null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set(assignedGroupIds));

  async function onSubmit(formData: FormData) {
    setPending(true);
    setMessage(null);
    setError(null);
    if (logoUrl) formData.set("logo_url", logoUrl);
    else formData.delete("logo_url");
    const res = await saveCardTheme(formData);
    setPending(false);
    if (!res.ok) {
      setError(res.detail ? `${res.message}\n${res.detail}` : res.message);
      return;
    }
    setMessage("Đã lưu nhóm thẻ.");
    router.refresh();
  }

  async function onDelete() {
    if (!theme) return;
    if (!confirm("Xóa nhóm thẻ này? Các ban đang dùng sẽ mất màu riêng.")) return;
    setPending(true);
    setError(null);
    const formData = new FormData();
    formData.set("id", theme.id);
    const res = await deleteCardTheme(formData);
    setPending(false);
    if (!res.ok) {
      setError(res.detail ? `${res.message}\n${res.detail}` : res.message);
      return;
    }
    router.push("/admin/the-nhan-vien/nhom-the");
  }

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <form action={onSubmit} className="grid gap-5">
      <input type="hidden" name="id" value={theme?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1">
          <label className="text-sm font-medium text-primary">Tên nhóm thẻ</label>
          <input name="name" defaultValue={theme?.name ?? ""} required className="input" />
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium text-primary">Thứ tự</label>
          <input
            type="number"
            name="sort_order"
            defaultValue={theme?.sort_order ?? 0}
            className="input"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-1">
          <label className="text-sm font-medium text-primary">Màu chính</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              name="primary_color"
              defaultValue={toInputColor(theme?.primary_color ?? "#279CD7")}
              className="h-9 w-12 rounded border border-line bg-transparent"
            />
            <input
              defaultValue={theme?.primary_color ?? "#279CD7"}
              className="input"
              readOnly
            />
          </div>
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium text-primary">Màu nền / viền</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              name="dark_color"
              defaultValue={toInputColor(theme?.dark_color ?? "#1C4592")}
              className="h-9 w-12 rounded border border-line bg-transparent"
            />
            <input defaultValue={theme?.dark_color ?? "#1C4592"} className="input" readOnly />
          </div>
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium text-primary">Màu nhấn</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              name="accent_color"
              defaultValue={toInputColor(theme?.accent_color ?? "#FFB020")}
              className="h-9 w-12 rounded border border-line bg-transparent"
            />
            <input defaultValue={theme?.accent_color ?? "#FFB020"} className="input" readOnly />
          </div>
        </div>
      </div>

      <CardLogoPicker
        name="logo_url"
        value={logoUrl}
        onChange={(v) => setLogoUrl(v)}
        label="Logo nhóm thẻ"
      />

      <div className="grid gap-2">
        <p className="text-sm font-medium text-primary">Áp dụng cho ban / khối</p>
        <p className="text-xs text-secondary">Một nhóm thẻ có thể dùng chung cho nhiều ban.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {groups.map((group) => (
            <label
              key={group.id}
              className="flex items-center gap-2 rounded-lg border border-line px-3 py-2"
            >
              <input
                type="checkbox"
                name="group_ids"
                value={group.id}
                checked={checked.has(group.id)}
                onChange={() => toggle(group.id)}
              />
              <span className="text-sm text-primary">{group.name}</span>
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-primary">
        <input type="checkbox" name="is_active" defaultChecked={theme?.is_active ?? true} />
        Đang sử dụng
      </label>

      {(message || error) && (
        <div className={error ? "alert-error" : "alert-success"}>
          <div className="whitespace-pre-wrap text-sm">{error || message}</div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={pending} className="btn-primary flex items-center gap-2">
          <Save size={16} />
          {pending ? "Đang lưu..." : "Lưu nhóm thẻ"}
        </button>
        {theme && (
          <button
            type="button"
            disabled={pending}
            onClick={onDelete}
            className="btn-ghost flex items-center gap-2 text-rose-600"
          >
            <Trash2 size={16} />
            Xóa
          </button>
        )}
      </div>
    </form>
  );
}
