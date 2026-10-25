-- ============================================================
-- Chức vụ & nhóm quyền + thẻ nhân viên dọc
--   position_groups : nhóm quyền (ánh xạ vai trò hệ thống + bộ quyền)
--   positions       : chức vụ (thuộc 1 nhóm quyền, quyết định kiểu thẻ)
--   profiles.position_id  : chức vụ của tài khoản
--   member_cards          : thêm card_size / card_style
-- Additive, idempotent — không phá dữ liệu cũ.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Nhóm quyền
-- ------------------------------------------------------------
create table if not exists public.position_groups (
  id               uuid primary key default gen_random_uuid(),
  key              text not null unique,
  name             text not null,
  description      text,
  -- Vai trò hệ thống: quyết định RLS + requireRole hiện có.
  role             text not null default 'collaborator'
                   check (role in ('admin', 'editor', 'collaborator')),
  can_manage_tasks boolean not null default false,
  -- Bộ quyền chi tiết: điều khiển menu và kiểm tra ở server action.
  permissions      text[] not null default '{}',
  sort_order       int not null default 0,
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. Chức vụ
-- ------------------------------------------------------------
create table if not exists public.positions (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique,
  name        text not null,
  group_id    uuid not null references public.position_groups (id) on delete restrict,
  -- Kiểu thẻ mặc định: ban điều hành / trưởng ban dùng 'executive'.
  card_style  text not null default 'member'
              check (card_style in ('executive', 'member')),
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists positions_group_idx on public.positions (group_id);

-- ------------------------------------------------------------
-- 3. Gán chức vụ cho hồ sơ
-- ------------------------------------------------------------
alter table public.profiles
  add column if not exists position_id uuid
  references public.positions (id) on delete set null;

create index if not exists profiles_position_idx on public.profiles (position_id);

-- ------------------------------------------------------------
-- 4. Thẻ: cỡ và kiểu
-- ------------------------------------------------------------
alter table public.member_cards
  add column if not exists card_size text not null default 'standard'
  check (card_size in ('standard', 'large'));

alter table public.member_cards
  add column if not exists card_style text not null default 'auto'
  check (card_style in ('auto', 'executive', 'member'));

-- ------------------------------------------------------------
-- 5. Trigger updated_at
-- ------------------------------------------------------------
drop trigger if exists set_updated_at_position_groups on public.position_groups;
create trigger set_updated_at_position_groups before update on public.position_groups
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at_positions on public.positions;
create trigger set_updated_at_positions before update on public.positions
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 6. RLS
-- ------------------------------------------------------------
alter table public.position_groups enable row level security;
alter table public.positions enable row level security;

drop policy if exists "position_groups read staff" on public.position_groups;
create policy "position_groups read staff" on public.position_groups
  for select using (public.is_staff());

drop policy if exists "position_groups write admin" on public.position_groups;
create policy "position_groups write admin" on public.position_groups
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "positions read staff" on public.positions;
create policy "positions read staff" on public.positions
  for select using (public.is_staff());

drop policy if exists "positions write admin" on public.positions;
create policy "positions write admin" on public.positions
  for all using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------
-- 7. Chặn tự nâng quyền qua bảng profiles
--    Policy "profiles update own" cho phép người dùng sửa hồ sơ của
--    chính mình; nếu không chặn, họ có thể tự đổi role/is_active/
--    can_manage_tasks/position_id. Trigger giữ nguyên các cột này khi
--    người gọi không phải admin (service role: auth.uid() is null).
-- ------------------------------------------------------------
create or replace function public.profiles_guard_sensitive()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.is_active := old.is_active;
    new.can_manage_tasks := old.can_manage_tasks;
    new.position_id := old.position_id;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_sensitive on public.profiles;
create trigger profiles_guard_sensitive before update on public.profiles
  for each row execute function public.profiles_guard_sensitive();

-- ------------------------------------------------------------
-- 8. Dữ liệu khởi tạo: nhóm quyền + chức vụ của tổ chức
-- ------------------------------------------------------------
insert into public.position_groups
  (key, name, description, role, can_manage_tasks, permissions, sort_order)
values
  (
    'dieu-hanh',
    'Ban Điều hành',
    'Điều hành chung: nội dung, nhân sự nội bộ, giao việc và duyệt kết quả.',
    'editor',
    true,
    array[
      'content.posts', 'content.media', 'collab.tasks', 'collab.manage',
      'achievements.view', 'projects.view', 'events.view', 'docs.view',
      'notify.view', 'contacts.view', 'cards.manage'
    ],
    10
  ),
  (
    'truyen-thong-ky-thuat',
    'Truyền thông & Kỹ thuật',
    'Nhóm dùng chung cho truyền thông và kỹ thuật: viết bài, quản lý ảnh, theo dõi công việc.',
    'editor',
    false,
    array[
      'content.posts', 'content.media', 'collab.tasks',
      'achievements.view', 'projects.view', 'events.view', 'docs.view',
      'notify.view'
    ],
    20
  ),
  (
    'thanh-vien',
    'Thành viên',
    'Thành viên hoạt động: nhận việc, xem tài liệu và thông báo nội bộ.',
    'collaborator',
    false,
    array[
      'collab.tasks', 'achievements.view', 'projects.view', 'events.view',
      'docs.view', 'notify.view'
    ],
    30
  )
on conflict (key) do nothing;

insert into public.positions (key, name, group_id, card_style, sort_order)
select v.key, v.name, g.id, v.card_style, v.sort_order
from (
  values
    ('truong-ban-dieu-hanh',  'Trưởng Ban Điều hành - Phó Ban', 'dieu-hanh',            'executive', 10),
    ('truong-ban-truyen-thong','Trưởng Ban Truyền thông',       'truyen-thong-ky-thuat','executive', 20),
    ('ho-tro-ky-thuat',       'Hỗ trợ kĩ thuật',                'truyen-thong-ky-thuat','member',    30),
    ('ban-truyen-thong',      'Ban truyền thông',               'truyen-thong-ky-thuat','member',    40),
    ('thanh-vien-tiep-can',   'Thành viên: Tiếp cận cộng đồng', 'thanh-vien',           'member',    50)
) as v(key, name, group_key, card_style, sort_order)
join public.position_groups g on g.key = v.group_key
on conflict (key) do nothing;
