-- ============================================================
-- Nền tảng mạng xã hội dành cho thành viên (tách khỏi admin)
-- Additive: bảng, hàm, RLS, policy storage.
-- ============================================================

-- 1) Thông báo (dùng cho trang thông báo nội bộ)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  title text,
  body text,
  read boolean not null default false,
  link text,
  metadata jsonb,
  created_at timestamptz not null default now()
);
create index if not exists notifications_recipient_idx on public.notifications (recipient_id, read, created_at desc);
alter table public.notifications enable row level security;

drop policy if exists "notifications own read" on public.notifications;
create policy "notifications own read" on public.notifications
  for select using (recipient_id = auth.uid());
drop policy if exists "notifications own update" on public.notifications;
create policy "notifications own update" on public.notifications
  for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
drop policy if exists "notifications admin all" on public.notifications;
create policy "notifications admin all" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- 2) Bài đăng mạng xã hội
create table if not exists public.member_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text,
  images jsonb default '[]'::jsonb,
  visibility text not null default 'members' check (visibility in ('members')),
  is_pinned boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists member_posts_author_idx on public.member_posts (author_id, created_at desc);
create index if not exists member_posts_created_idx on public.member_posts (created_at desc) where deleted_at is null;
drop trigger if exists set_updated_at_member_posts on public.member_posts;
create trigger set_updated_at_member_posts before update on public.member_posts
  for each row execute function public.set_updated_at();
alter table public.member_posts enable row level security;

drop policy if exists "member_posts read staff" on public.member_posts;
create policy "member_posts read staff" on public.member_posts
  for select using (public.is_staff() and deleted_at is null);
drop policy if exists "member_posts insert staff" on public.member_posts;
create policy "member_posts insert staff" on public.member_posts
  for insert with check (public.is_staff() and author_id = auth.uid());
drop policy if exists "member_posts update own" on public.member_posts;
create policy "member_posts update own" on public.member_posts
  for update using (author_id = auth.uid() or public.is_admin()) with check (author_id = auth.uid() or public.is_admin());
drop policy if exists "member_posts delete own or admin" on public.member_posts;
create policy "member_posts delete own or admin" on public.member_posts
  for delete using (author_id = auth.uid() or public.is_admin());

-- 3) Thích bài đăng
create table if not exists public.member_post_likes (
  post_id uuid not null references public.member_posts (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, profile_id)
);
create index if not exists member_post_likes_post_idx on public.member_post_likes (post_id);
alter table public.member_post_likes enable row level security;

drop policy if exists "member_post_likes read staff" on public.member_post_likes;
create policy "member_post_likes read staff" on public.member_post_likes
  for select using (public.is_staff());
drop policy if exists "member_post_likes insert own" on public.member_post_likes;
create policy "member_post_likes insert own" on public.member_post_likes
  for insert with check (public.is_staff() and profile_id = auth.uid());
drop policy if exists "member_post_likes delete own" on public.member_post_likes;
create policy "member_post_likes delete own" on public.member_post_likes
  for delete using (profile_id = auth.uid());

-- 4) Bình luận
create table if not exists public.member_post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.member_posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists member_post_comments_post_idx on public.member_post_comments (post_id, created_at);
alter table public.member_post_comments enable row level security;

drop policy if exists "member_post_comments read staff" on public.member_post_comments;
create policy "member_post_comments read staff" on public.member_post_comments
  for select using (public.is_staff() and deleted_at is null);
drop policy if exists "member_post_comments insert staff" on public.member_post_comments;
create policy "member_post_comments insert staff" on public.member_post_comments
  for insert with check (public.is_staff() and author_id = auth.uid() and length(trim(body)) > 0);
drop policy if exists "member_post_comments delete own or admin" on public.member_post_comments;
create policy "member_post_comments delete own or admin" on public.member_post_comments
  for delete using (author_id = auth.uid() or public.is_admin());

-- 5) Danh bạ thành viên (chỉ staff xem)
create or replace function public.member_directory()
returns table (
  id uuid,
  full_name text,
  username text,
  email text,
  role text,
  avatar_url text,
  bio text,
  phone text,
  facebook_url text,
  zalo_url text,
  position_id uuid,
  position_name text,
  is_active boolean,
  can_manage_tasks boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.full_name, p.username, p.email, p.role, p.avatar_url, p.bio, p.phone, p.facebook_url, p.zalo_url,
         p.position_id, pos.name as position_name, p.is_active, p.can_manage_tasks
    from public.profiles p
    left join public.positions pos on pos.id = p.position_id
   where public.is_staff() and p.is_active
   order by p.full_name asc nulls last, p.email asc;
$$;

create or replace function public.member_profile(p_id uuid)
returns table (
  id uuid,
  full_name text,
  username text,
  email text,
  role text,
  avatar_url text,
  bio text,
  phone text,
  facebook_url text,
  zalo_url text,
  position_id uuid,
  position_name text,
  is_active boolean,
  total_points bigint,
  total_medals bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.full_name, p.username, p.email, p.role, p.avatar_url, p.bio, p.phone, p.facebook_url, p.zalo_url,
         p.position_id, pos.name as position_name, p.is_active,
         coalesce(lp.points, 0)::bigint as total_points,
         coalesce(pm.medals, 0)::bigint as total_medals
    from public.profiles p
    left join public.positions pos on pos.id = p.position_id
    left join (select l.profile_id, sum(l.points) as points from public.contribution_ledger l group by l.profile_id) lp on lp.profile_id = p.id
    left join (select m.profile_id, count(*) as medals from public.profile_medals m group by m.profile_id) pm on pm.profile_id = p.id
   where public.is_staff() and p.is_active and p.id = p_id;
$$;

revoke all on function public.member_directory() from public, anon;
grant execute on function public.member_directory() to authenticated;
revoke all on function public.member_profile(uuid) from public, anon;
grant execute on function public.member_profile(uuid) to authenticated;

-- 6) Policy storage cho ảnh feed
drop policy if exists "site-assets social feed upload" on storage.objects;
create policy "site-assets social feed upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'site-assets'
    and public.is_staff()
    and (storage.foldername(name))[1] = 'uploads'
    and (storage.foldername(name))[2] = 'feed'
  );
drop policy if exists "site-assets social feed delete own" on storage.objects;
create policy "site-assets social feed delete own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'site-assets'
    and public.is_staff()
    and (storage.foldername(name))[1] = 'uploads'
    and (storage.foldername(name))[2] = 'feed'
    and (storage.foldername(name))[3] = auth.uid()::text
  );
