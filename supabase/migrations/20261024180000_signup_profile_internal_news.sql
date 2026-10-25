-- ============================================================
-- Đăng ký mở tài khoản (có duyệt) · Trang cá nhân · Tin nội bộ
-- Additive, idempotent — không phá dữ liệu cũ.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Đơn đăng ký mở tài khoản
-- ------------------------------------------------------------
create table if not exists public.account_requests (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null,
  email           text not null,
  phone           text,
  -- Chức vụ mong muốn (tham khảo khi duyệt, không tự gán).
  position_id     uuid references public.positions (id) on delete set null,
  desired_position text,
  message         text,
  -- Mật khẩu đã băm do Supabase Auth quản lý; ở đây chỉ giữ email + trạng thái.
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected')),
  review_note     text,
  reviewed_by     uuid references public.profiles (id) on delete set null,
  reviewed_at     timestamptz,
  -- Tài khoản được tạo khi duyệt.
  created_profile_id uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists account_requests_status_idx
  on public.account_requests (status, created_at desc);
create index if not exists account_requests_email_idx
  on public.account_requests (lower(email));

drop trigger if exists set_updated_at_account_requests on public.account_requests;
create trigger set_updated_at_account_requests before update on public.account_requests
  for each row execute function public.set_updated_at();

alter table public.account_requests enable row level security;

-- Người ngoài gửi đơn: chỉ được INSERT, không đọc được đơn của người khác.
drop policy if exists "account_requests insert public" on public.account_requests;
create policy "account_requests insert public" on public.account_requests
  for insert with check (status = 'pending' and reviewed_by is null);

-- Admin đọc/duyệt/xoá.
drop policy if exists "account_requests select admin" on public.account_requests;
create policy "account_requests select admin" on public.account_requests
  for select using (public.is_admin());

drop policy if exists "account_requests update admin" on public.account_requests;
create policy "account_requests update admin" on public.account_requests
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "account_requests delete admin" on public.account_requests;
create policy "account_requests delete admin" on public.account_requests
  for delete using (public.is_admin());

-- ------------------------------------------------------------
-- 2. Trang cá nhân: thông tin tự giới thiệu
-- ------------------------------------------------------------
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists facebook_url text;
alter table public.profiles add column if not exists zalo_url text;

-- ------------------------------------------------------------
-- 3. Tin nội bộ: tách khỏi tin công khai
--    visibility = 'public'  → hiện ở /tin-tuc và trang chủ
--    visibility = 'internal'→ chỉ nhân sự đã đăng nhập đọc được
-- ------------------------------------------------------------
alter table public.posts
  add column if not exists visibility text not null default 'public'
  check (visibility in ('public', 'internal'));

create index if not exists posts_visibility_idx
  on public.posts (visibility, published_at desc);

-- Đọc: công khai chỉ thấy bài public; nhân sự thấy cả internal.
drop policy if exists "posts read published or staff" on public.posts;
create policy "posts read published or staff" on public.posts
  for select using (
    (status = 'published' and visibility = 'public')
    or public.is_staff()
  );

-- ------------------------------------------------------------
-- 4. Danh mục chức vụ cho trang đăng ký công khai
--    Chỉ lộ id + tên chức vụ đang dùng; không lộ nhóm quyền.
-- ------------------------------------------------------------
create or replace view public.public_positions as
  select id, name, sort_order
  from public.positions
  where is_active;

grant select on public.public_positions to anon, authenticated;
