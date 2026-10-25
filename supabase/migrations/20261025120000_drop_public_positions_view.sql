-- ============================================================
-- Bỏ chức vụ khỏi đơn đăng ký mở tài khoản.
--   · Trang /dang-ky không còn ô chọn chức vụ.
--   · View public_positions (chỉ phục vụ ô chọn đó) không còn dùng.
-- Giữ nguyên cột position_id / desired_position để không mất dữ liệu
-- của các đơn cũ; admin vẫn gán chức vụ khi duyệt.
-- ============================================================

drop view if exists public.public_positions;
