-- ============================================================
-- Đăng ký: người dùng tự đặt mật khẩu.
--   Tài khoản Supabase Auth được tạo ngay khi gửi đơn nhưng ở trạng thái
--   CHƯA xác nhận email → không đăng nhập được cho tới khi admin duyệt.
--   Mật khẩu do Supabase Auth băm, không lưu trong bảng này.
-- ============================================================

alter table public.account_requests
  add column if not exists auth_user_id uuid;

create index if not exists account_requests_auth_user_idx
  on public.account_requests (auth_user_id);

comment on column public.account_requests.auth_user_id is
  'Tài khoản Supabase Auth (chưa xác nhận) tạo lúc gửi đơn; admin duyệt sẽ xác nhận email.';
