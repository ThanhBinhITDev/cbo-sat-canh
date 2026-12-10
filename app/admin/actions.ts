"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/admin/actions";

export async function signIn(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState & { redirectTo?: string }> {
  const identifier = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const den = String(formData.get("den") ?? "").trim();

  if (!identifier || !password) {
    return { ok: false, message: "Vui lòng nhập email/tên đăng nhập và mật khẩu." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, message: "Chưa cấu hình Supabase. Kiểm tra file .env.local." };
  }

  let email = identifier.toLowerCase();
  if (!email.includes("@")) {
    const { data: resolved } = await supabase.rpc("resolve_login_identifier", {
      p_identifier: identifier,
    });
    if (typeof resolved === "string" && resolved.includes("@")) {
      email = resolved.toLowerCase();
    }
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, message: "Email/tên đăng nhập hoặc mật khẩu không đúng." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  let redirectTo = "/feed";
  if (den && (den.startsWith("/admin") || den.startsWith("/feed")) && !den.startsWith("//") && !den.includes("..")) {
    redirectTo = den;
  } else if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    redirectTo = profile?.role === "admin" ? "/admin" : "/feed";
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Đăng nhập thành công.", redirectTo };
}

export async function signOut() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/dang-nhap");
}
