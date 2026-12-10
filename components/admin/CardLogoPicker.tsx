"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "site-assets";

function safeName(name: string) {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-")
      .slice(-60) || "logo"
  );
}

export default function CardLogoPicker({
  name,
  value,
  onChange,
  label = "Logo thẻ",
}: {
  name: string;
  value: string | null;
  onChange: (url: string | null) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPick(file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Chỉ chấp nhận tệp ảnh.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("Ảnh vượt quá 3MB.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Phiên đăng nhập không hợp lệ.");

      const path = `uploads/cards/${user.id}/${Date.now()}-${safeName(file.name)}`;
      const { error: up } = await supabase.storage.from(BUCKET).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });
      if (up) throw new Error(up.message);

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tải logo thất bại.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium text-primary">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-line bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="Logo thẻ" className="h-full w-full object-contain" />
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="btn-ghost flex items-center gap-2"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
            Tải logo
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onPick(file);
          }}
        />
        <input type="hidden" name={name} value={value ?? ""} />
        <input
          type="text"
          placeholder="hoặc dán URL logo"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value.trim() || null)}
          className="input flex-1 min-w-[220px]"
        />
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
