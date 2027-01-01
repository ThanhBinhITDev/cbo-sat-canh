"use server";

import { revalidatePath } from "next/cache";
import { requireRole, AuthError } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidEmail } from "@/lib/account";
import type { ActionState } from "@/lib/admin/actions";

const PATH = "/admin/dang-ky";
const PUBLIC_PATH = "/dang-ky";

function text(v: FormDataEntryValue | null, max = 300) {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

/** Giá trị thô — không trim (dùng cho mật khẩu). */
function raw(v: FormDataEntryValue | null, max = 200) {
  if (typeof v !== "string") return "";
  return v.slice(0, max);
}

/** Mật khẩu ngẫu nhiên cho đơn cũ chưa có tài khoản Auth. */
function randomPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let out = "";
  const bytes = new Uint32Array(16);
  crypto.getRandomValues(bytes);
  for (const b of bytes) out += chars[b % chars.length];
  return out;
}

function fail(message: string): ActionState {
  return { ok: false, message };
}

function authMessage(e: unknown): ActionState {
  if (e instanceof AuthError) {
    return {
      ok: false,
      message:
        e.code === "forbidden"
          ? "Bạn không có quyền thực hiện thao tác này."
          : "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    };
  }
  const detail = e instanceof Error ? e.message : String(e);
  console.error("[account-request]", e);
  return { ok: false, message: `Không thực hiện được: ${detail.slice(0, 200)}` };
}

/* ------------------------------------------------------------------ *
 * Công khai: gửi đơn đăng ký
 * ------------------------------------------------------------------ */

const PHONE_RE = /^0\d{9,10}$/;

/** Mật khẩu do người dùng tự đặt khi đăng ký. Trả về lỗi hoặc null. */
function validatePassword(password: string, confirm: string): string | null {
  if (password.length < 8) return "Mật khẩu phải có ít nhất 8 ký tự.";
  if (password.length > 72) return "Mật khẩu tối đa 72 ký tự.";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Mật khẩu phải có cả chữ và số.";
  }
  if (password !== confirm) return "Mật khẩu nhập lại không khớp.";
  return null;
}

/**
 * Người ngoài gửi đơn mở tài khoản. Không cần đăng nhập.
 * Ghi bằng anon key — RLS chỉ cho INSERT với status='pending'.
 */
export async function submitAccountRequest(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  // Honeypot: bot điền ô ẩn → giả vờ thành công.
  if (text(formData.get("website"), 200)) {
    return { ok: true, message: "Đã gửi đơn đăng ký." };
  }

  const fullName = text(formData.get("full_name"), 150);
  const email = text(formData.get("email"), 200).toLowerCase();
  const phone = text(formData.get("phone"), 20).replace(/[\s.\-()]/g, "");
  const message = text(formData.get("message"), 1000);
  const password = raw(formData.get("password"), 100);
  const confirm = raw(formData.get("confirm"), 100);

  if (fullName.length < 2) return fail("Vui lòng nhập họ và tên.");
  if (!isValidEmail(email)) return fail("Email chưa đúng định dạng.");
  if (!PHONE_RE.test(phone)) return fail("Số điện thoại chưa hợp lệ (10–11 số, bắt đầu bằng 0).");
  const passwordError = validatePassword(password, confirm);
  if (passwordError) return fail(passwordError);
  if (formData.get("consent") !== "on") {
    return fail("Vui lòng đọc và đồng ý với Chính sách bảo mật trước khi gửi đơn.");
  }

  const admin = createAdminClient();
  if (!admin) {
    return fail("Thiếu SUPABASE_SECRET_KEY trong .env.local — không gửi được đơn.");
  }

  // Không cho gửi trùng khi đơn trước còn chờ.
  // Người ngoài không đọc được account_requests (RLS chỉ cho INSERT) nên phải
  // kiểm tra bằng admin client.
  const { data: existing } = await admin
    .from("account_requests")
    .select("id")
    .eq("email", email)
    .eq("status", "pending")
    .limit(1);
  if (existing?.length) {
    return fail("Email này đã có đơn đang chờ duyệt. Vui lòng chờ quản trị viên phản hồi.");
  }

  // Tạo tài khoản Auth NGAY, nhưng chưa xác nhận email → không đăng nhập được.
  // Nhờ vậy mật khẩu do người dùng tự đặt và Supabase băm, không lưu plaintext.

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: false,
    user_metadata: { full_name: fullName },
  });

  if (createErr || !created.user) {
    const msg = createErr?.message ?? "";
    if (/already|exists|registered/i.test(msg)) {
      return fail(
        "Email này đã có tài khoản hoặc đơn đăng ký. Vui lòng đăng nhập hoặc dùng email khác.",
      );
    }
    return fail(`Không tạo được tài khoản: ${msg || "lỗi không rõ"}`);
  }

  // Ghi đơn bằng service role: trang công khai không còn quyền INSERT trực tiếp,
  // nên không thể chèn đơn giả bỏ qua bước đặt mật khẩu.
  const { error } = await admin.from("account_requests").insert({
    full_name: fullName,
    email,
    phone,
    message: message || null,
    status: "pending",
    auth_user_id: created.user.id,
  });

  if (error) {
    // Không để lại tài khoản mồ côi nếu không ghi được đơn.
    await admin.auth.admin.deleteUser(created.user.id);
    if (/does not exist|schema cache/i.test(error.message)) {
      return fail("Bảng account_requests chưa tồn tại — hãy chạy migration mới nhất.");
    }
    return fail(`Không gửi được đơn: ${error.message}`);
  }

  revalidatePath(PATH);
  revalidatePath(PUBLIC_PATH);
  return {
    ok: true,
    message: "Đã gửi đơn đăng ký. Quản trị viên sẽ kiểm tra và phản hồi qua email.",
  };
}

/* ------------------------------------------------------------------ *
 * Admin: duyệt / từ chối
 * ------------------------------------------------------------------ */

/** Duyệt đơn: xác nhận email của tài khoản đã tạo lúc gửi đơn, rồi tạo hồ sơ. */
export async function approveAccountRequest(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  let reviewerId = "";
  try {
    const user = await requireRole(["admin"]);
    reviewerId = user.id;
  } catch (e) {
    return authMessage(e);
  }

  const id = text(formData.get("id"), 64);
  const role = text(formData.get("role"), 20) || "collaborator";
  const positionId = text(formData.get("position_id"), 64);
  const note = text(formData.get("review_note"), 500);

  if (!id) return fail("Thiếu mã đơn đăng ký.");
  if (!["admin", "editor", "collaborator"].includes(role)) {
    return fail("Vai trò không hợp lệ.");
  }

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  const { data: request, error: readErr } = await supabase
    .from("account_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (readErr) return fail(`Không đọc được đơn: ${readErr.message}`);
  if (!request) return fail("Đơn đăng ký không tồn tại.");
  if (request.status !== "pending") return fail("Đơn này đã được xử lý.");

  const admin = createAdminClient();
  if (!admin) {
    return fail("Thiếu SUPABASE_SECRET_KEY trong .env.local — không tạo được tài khoản.");
  }

  // Tài khoản Auth đã được tạo lúc gửi đơn (chưa xác nhận email).
  // Duyệt = xác nhận email để họ đăng nhập được bằng mật khẩu tự đặt.
  const authUserId = request.auth_user_id as string | null;
  let userId = authUserId;
  let createdHere = false;

  if (!userId) {
    // Đơn cũ (gửi trước khi có mật khẩu tự đặt): tạo tài khoản với mật khẩu ngẫu nhiên,
    // người dùng đổi qua "Quên mật khẩu" hoặc admin đặt lại.
    const temp = randomPassword();
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email: request.email,
      password: temp,
      email_confirm: true,
      user_metadata: { full_name: request.full_name },
    });
    if (createErr || !created.user) {
      return fail(
        createErr?.message?.includes("already")
          ? "Email này đã có tài khoản trong hệ thống."
          : `Không tạo được tài khoản: ${createErr?.message ?? "lỗi không rõ"}`,
      );
    }
    userId = created.user.id;
    createdHere = true;
  } else {
    const { error: confirmErr } = await admin.auth.admin.updateUserById(userId, {
      email_confirm: true,
    });
    if (confirmErr) {
      return fail(`Không xác nhận được email: ${confirmErr.message}`);
    }
  }

  const { error: profileErr } = await admin.from("profiles").upsert({
    id: userId,
    full_name: request.full_name,
    email: request.email,
    phone: request.phone,
    role,
    is_active: true,
    position_id: positionId || null,
  });

  if (profileErr) {
    if (createdHere) await admin.auth.admin.deleteUser(userId);
    return fail(`Không tạo được hồ sơ: ${profileErr.message}`);
  }

  const { error: updateErr } = await supabase
    .from("account_requests")
    .update({
      status: "approved",
      review_note: note || null,
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
      created_profile_id: userId,
    })
    .eq("id", id);
  if (updateErr) return fail(`Đã tạo tài khoản nhưng không cập nhật được đơn: ${updateErr.message}`);

  revalidatePath(PATH);
  revalidatePath("/admin/tai-khoan");
  return {
    ok: true,
    message: createdHere
      ? `Đã duyệt ${request.email}. Đơn này gửi trước khi có mật khẩu tự đặt — hãy đặt mật khẩu cho họ ở trang Tài khoản.`
      : `Đã duyệt ${request.email}. Người dùng đăng nhập bằng mật khẩu họ đã tự đặt khi gửi đơn.`,
  };
}

/** Từ chối đơn (kèm lý do). */
export async function rejectAccountRequest(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  let reviewerId = "";
  try {
    const user = await requireRole(["admin"]);
    reviewerId = user.id;
  } catch (e) {
    return authMessage(e);
  }

  const id = text(formData.get("id"), 64);
  const note = text(formData.get("review_note"), 500);
  if (!id) return fail("Thiếu mã đơn đăng ký.");

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  const { data: request } = await supabase
    .from("account_requests")
    .select("auth_user_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("account_requests")
    .update({
      status: "rejected",
      review_note: note || null,
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("status", "pending");

  if (error) return fail(`Không từ chối được: ${error.message}`);

  // Giải phóng email: xoá tài khoản Auth chưa xác nhận đã tạo lúc gửi đơn.
  const authUserId = (request as { auth_user_id: string | null } | null)?.auth_user_id;
  if (authUserId) {
    const admin = createAdminClient();
    await admin?.auth.admin.deleteUser(authUserId);
  }

  revalidatePath(PATH);
  return { ok: true, message: "Đã từ chối đơn đăng ký." };
}

/** Xoá đơn (dọn dữ liệu). */
export async function deleteAccountRequest(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireRole(["admin"]);
  } catch (e) {
    return authMessage(e);
  }

  const id = text(formData.get("id"), 64);
  if (!id) return fail("Thiếu mã đơn đăng ký.");

  const supabase = await createClient();
  if (!supabase) return fail("Chưa cấu hình Supabase (thiếu .env.local).");

  // Đơn chờ duyệt còn giữ tài khoản Auth chưa xác nhận → xoá kèm để giải phóng email.
  const { data: request } = await supabase
    .from("account_requests")
    .select("auth_user_id, status")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("account_requests").delete().eq("id", id);
  if (error) return fail(`Không xoá được đơn: ${error.message}`);

  const row = request as { auth_user_id: string | null; status: string } | null;
  if (row?.status === "pending" && row.auth_user_id) {
    const admin = createAdminClient();
    await admin?.auth.admin.deleteUser(row.auth_user_id);
  }

  revalidatePath(PATH);
  return { ok: true, message: "Đã xoá đơn đăng ký." };
}
