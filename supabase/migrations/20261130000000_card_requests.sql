create table if not exists public.card_requests (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null,
  position        text not null default '',
  employee_code   text not null default '',
  avatar_url      text,
  logo_key        text not null default 'logoSquare',
  card_style      text not null default 'member'
                  check (card_style in ('executive', 'member')),
  palette_key     text not null default 'cbo'
                  check (palette_key in ('cbo', 'green', 'brown', 'purple')),
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'printed', 'rejected')),
  review_note     text,
  reviewed_by     uuid references public.profiles (id) on delete set null,
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists card_requests_status_created_idx
  on public.card_requests (status, created_at desc);

drop trigger if exists set_updated_at_card_requests on public.card_requests;
create trigger set_updated_at_card_requests before update on public.card_requests
  for each row execute function public.set_updated_at();

alter table public.card_requests enable row level security;

drop policy if exists "card_requests select admin" on public.card_requests;
create policy "card_requests select admin" on public.card_requests
  for select using (public.is_admin());

drop policy if exists "card_requests update admin" on public.card_requests;
create policy "card_requests update admin" on public.card_requests
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "card_requests delete admin" on public.card_requests;
create policy "card_requests delete admin" on public.card_requests
  for delete using (public.is_admin());

-- Supabase 2026-04-28: bảng mới không tự động exposed qua Data API.
-- Admin đọc/ghi bằng client authenticated, public submit dùng service_role.
grant usage on schema public to anon, authenticated;
grant select, update, delete on public.card_requests to authenticated;
grant all on public.card_requests to service_role;

insert into public.site_settings (key, value)
values ('card_public_enabled', 'true'::jsonb)
on conflict (key) do nothing;

notify pgrst, 'reload schema';
