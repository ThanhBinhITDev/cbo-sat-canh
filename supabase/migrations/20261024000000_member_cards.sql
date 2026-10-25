-- ============================================================
-- Thẻ nhân viên — mỗi tài khoản nội bộ có 1 thẻ (1:1 với profiles)
-- Chạy sau các migration cộng tác. Additive, không phá dữ liệu cũ.
-- ============================================================

create table if not exists public.member_cards (
  profile_id    uuid primary key references public.profiles (id) on delete cascade,
  -- Cho phép ghi tên hiển thị riêng trên thẻ; để trống thì dùng profiles.full_name.
  display_name  text,
  position      text,
  department    text,
  employee_code text,
  phone         text,
  joined_on     date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists member_cards_department_idx
  on public.member_cards (department);

drop trigger if exists set_updated_at_member_cards on public.member_cards;
create trigger set_updated_at_member_cards before update on public.member_cards
  for each row execute function public.set_updated_at();

alter table public.member_cards enable row level security;

-- Mỗi người đọc/sửa thẻ của mình; admin đọc và sửa được tất cả.
drop policy if exists "member_cards select own or admin" on public.member_cards;
create policy "member_cards select own or admin" on public.member_cards
  for select using (profile_id = auth.uid() or public.is_admin());

drop policy if exists "member_cards insert own or admin" on public.member_cards;
create policy "member_cards insert own or admin" on public.member_cards
  for insert with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "member_cards update own or admin" on public.member_cards;
create policy "member_cards update own or admin" on public.member_cards
  for update using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "member_cards delete admin" on public.member_cards;
create policy "member_cards delete admin" on public.member_cards
  for delete using (public.is_admin());
