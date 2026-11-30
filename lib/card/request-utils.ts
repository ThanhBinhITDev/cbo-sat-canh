import { storagePathFromPublicUrl } from "@/lib/avatar";
import type { createAdminClient } from "@/lib/supabase/admin";

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

export const MAX_CARD_AVATAR_BYTES = 10 * 1024 * 1024;
const CLIENT_KEY_RE = /^[A-Za-z0-9_-]{8,120}$/;

export function cleanCardText(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, max);
}

export function isValidClientKey(value: unknown): value is string {
  return typeof value === "string" && CLIENT_KEY_RE.test(value);
}

export async function uploadCardAvatar(
  admin: AdminClient,
  dataUrl: unknown,
): Promise<{ url: string | null; error: string | null }> {
  const raw = typeof dataUrl === "string" ? dataUrl : "";
  const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(raw);
  if (!match) return { url: null, error: null };

  const bytes = Uint8Array.from(atob(match[2]!.replace(/\s/g, "")), (char) =>
    char.charCodeAt(0),
  );
  if (bytes.byteLength > MAX_CARD_AVATAR_BYTES) {
    return { url: null, error: "Ảnh đại diện không được lớn hơn 10MB." };
  }

  const ext = match[1] === "image/jpeg" ? "jpg" : match[1]!.split("/")[1]!;
  const path = `card-requests/${globalThis.crypto.randomUUID()}.${ext}`;
  const { error } = await admin.storage
    .from("site-assets")
    .upload(path, bytes, { contentType: match[1], upsert: false });
  if (error) return { url: null, error: "Không tải được ảnh đại diện. Vui lòng thử lại." };

  return {
    url: admin.storage.from("site-assets").getPublicUrl(path).data.publicUrl,
    error: null,
  };
}

export async function removeCardAvatar(admin: AdminClient, url: string | null): Promise<void> {
  if (!url) return;
  const path = storagePathFromPublicUrl(url);
  if (!path?.startsWith("card-requests/")) return;
  await admin.storage.from("site-assets").remove([path]);
}
