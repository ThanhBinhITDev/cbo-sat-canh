"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Send, X } from "lucide-react";
import { createPost } from "@/lib/feed/actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";

export default function FeedComposer({
  avatarUrl,
  fullName,
}: {
  avatarUrl?: string | null;
  fullName: string;
}) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const initial = (fullName || "").slice(0, 1).toUpperCase();

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files || []);
    const imgs = list.filter((f) => f.type.startsWith("image/")).slice(0, 4);
    setFiles(imgs);
    setPreviews(imgs.map((f) => URL.createObjectURL(f)));
  }

  function remove(i: number) {
    setFiles((f) => f.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
    if (inputRef.current) inputRef.current.value = "";
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    files.forEach((f) => fd.append("images", f));
    startTransition(async () => {
      const res = await submitWithToast(fd, createPost, { loading: "Đang đăng..." });
      if (res.ok) {
        form.reset();
        setFiles([]);
        setPreviews([]);
        if (inputRef.current) inputRef.current.value = "";
        router.refresh();
      }
    });
  }

  return (
    <div className="mb-3 rounded-lg bg-white shadow-sm">
      <form ref={formRef} onSubmit={onSubmit}>
        <div className="flex items-start gap-2 p-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              initial
            )}
          </span>
          <textarea
            name="body"
            rows={2}
            placeholder={`${fullName.split(" ").slice(-1)[0] || "Bạn"} ơi, bạn đang nghĩ gì?`}
            className="min-h-[44px] flex-1 resize-none rounded-full bg-[#f0f2f5] px-4 py-2.5 text-sm text-[#050505] outline-none placeholder:text-[#65676b] focus:bg-[#e4e6eb]"
          />
        </div>

        {previews.length > 0 && (
          <div className="grid grid-cols-2 gap-1 px-3 pb-2">
            {previews.map((src, i) => (
              <div key={i} className="relative overflow-hidden rounded-lg">
                <img src={src} alt="" className="h-40 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white"
                  aria-label="Bỏ ảnh"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mx-3 border-t border-[#ced0d4]" />
        <div className="flex items-center justify-between px-3 py-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#65676b] hover:bg-[#f2f2f2]"
          >
            <ImagePlus size={19} className="text-[#45bd62]" /> Ảnh
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={onPick}
          />
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            <Send size={15} /> {pending ? "Đang đăng..." : "Đăng"}
          </button>
        </div>
      </form>
    </div>
  );
}
