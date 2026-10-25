"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, Phone, Save } from "lucide-react";
import { FacebookIcon, MessengerIcon } from "@/components/site/BrandIcons";
import { Field } from "@/components/admin/ui";
import AvatarPicker from "@/components/admin/AvatarPicker";
import { updateMyPublicProfile } from "@/lib/admin/profile-actions";
import { submitWithToast } from "@/lib/admin/submit-with-toast";
import type { Profile } from "@/lib/types";

export default function PublicProfileForm({ profile }: { profile: Profile }) {
  const [pending, setPending] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    try {
      const formData = new FormData(e.currentTarget);
      await submitWithToast(formData, updateMyPublicProfile, {
        loading: "Đang lưu trang cá nhân...",
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <AvatarPicker
        profileId={profile.id}
        value={profile.avatar_url}
        fullName={profile.full_name || profile.email}
      />

      <Field
        label="Giới thiệu bản thân"
        hint="Tối đa 1000 ký tự — hiển thị trên trang cá nhân của bạn."
      >
        <textarea
          name="bio"
          rows={5}
          maxLength={1000}
          defaultValue={profile.bio ?? ""}
          className="textarea"
          placeholder="Vai trò của bạn trong tổ chức, lĩnh vực bạn phụ trách, điều bạn quan tâm..."
        />
      </Field>

      <Field label="Số điện thoại liên hệ" hint="Chỉ hiện trên trang cá nhân, không in lên thẻ.">
        <input
          name="phone"
          defaultValue={profile.phone ?? ""}
          maxLength={20}
          inputMode="tel"
          className="input"
          placeholder="09xx xxx xxx"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Facebook" hint="Dán link trang cá nhân.">
          <div className="relative">
            <FacebookIcon
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-primary"
            />
            <input
              name="facebook_url"
              type="url"
              defaultValue={profile.facebook_url ?? ""}
              maxLength={500}
              className="input !pl-9"
              placeholder="https://facebook.com/..."
            />
          </div>
        </Field>

        <Field label="Zalo" hint="Dán link Zalo của bạn.">
          <div className="relative">
            <MessengerIcon
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-primary"
            />
            <input
              name="zalo_url"
              type="url"
              defaultValue={profile.zalo_url ?? ""}
              maxLength={500}
              className="input !pl-9"
              placeholder="https://zalo.me/..."
            />
          </div>
        </Field>
      </div>

      <div className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
        Họ tên, email và chức vụ lấy từ hồ sơ tài khoản.{" "}
        <Link href="/admin/ho-so" className="font-bold text-primary hover:underline">
          Sửa hồ sơ
        </Link>{" "}
        nếu cần đổi.
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full !py-2.5 text-sm disabled:opacity-60"
      >
        {pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
        {pending ? "Đang lưu..." : "Lưu trang cá nhân"}
      </button>
    </form>
  );
}

/** Khối xem trước trang cá nhân (dùng chung cho trang admin). */
export function ProfilePreview({
  profile,
  positionName,
  roleLabel,
}: {
  profile: Profile;
  positionName: string | null;
  roleLabel: string;
}) {
  const initial = (profile.full_name || profile.email).slice(0, 1).toUpperCase();

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div
        className="h-24"
        style={{
          background: "linear-gradient(120deg, var(--brand-dark), var(--brand-primary))",
        }}
      />
      <div className="px-5 pb-5">
        <div className="-mt-12 flex items-end gap-4">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt=""
              className="h-24 w-24 shrink-0 rounded-full border-4 border-surface object-cover"
            />
          ) : (
            <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full border-4 border-surface bg-primary/10 text-3xl font-black text-primary">
              {initial}
            </span>
          )}
          <div className="min-w-0 pb-1">
            <p className="truncate text-lg font-extrabold">{profile.full_name || profile.email}</p>
            <p className="truncate text-sm font-semibold text-primary">{positionName ?? roleLabel}</p>
          </div>
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink/75">
          {profile.bio || "Chưa có giới thiệu."}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {profile.phone && (
            <a
              href={`tel:${profile.phone.replace(/\D/g, "")}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs font-bold text-ink/70 transition hover:border-primary hover:text-primary"
            >
              <Phone size={13} /> {profile.phone}
            </a>
          )}
          {profile.facebook_url && (
            <a
              href={profile.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs font-bold text-ink/70 transition hover:border-primary hover:text-primary"
            >
              <FacebookIcon size={13} /> Facebook <ExternalLink size={11} />
            </a>
          )}
          {profile.zalo_url && (
            <a
              href={profile.zalo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs font-bold text-ink/70 transition hover:border-primary hover:text-primary"
            >
              <MessengerIcon size={13} /> Zalo <ExternalLink size={11} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
