-- ============================================================
-- Đăng ký có mật khẩu tự đặt: bỏ quyền INSERT trực tiếp cho anon.
--   Trước đây policy "account_requests insert public" cho phép bất kỳ ai
--   POST thẳng vào bảng, tạo đơn giả bỏ qua bước đặt mật khẩu / tạo tài khoản.
--   Nay đơn chỉ được ghi qua server action dùng service role.
-- ============================================================

drop policy if exists "account_requests insert public" on public.account_requests;
