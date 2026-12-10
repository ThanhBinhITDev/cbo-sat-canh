-- Nhóm thẻ: bộ màu + logo dùng chung cho một hoặc nhiều ban/khối.
create table if not exists public.card_themes (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  primary_color text not null default '#279CD7',
  dark_color text not null default '#1C4592',
  accent_color text not null default '#FFB020',
  logo_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_updated_at_card_themes on public.card_themes;
create trigger set_updated_at_card_themes before update on public.card_themes
  for each row execute function public.set_updated_at();

alter table public.card_themes enable row level security;

drop policy if exists "card_themes read staff" on public.card_themes;
create policy "card_themes read staff" on public.card_themes
  for select using (public.is_staff());

drop policy if exists "card_themes admin all" on public.card_themes;
create policy "card_themes admin all" on public.card_themes
  for all using (public.is_admin()) with check (public.is_admin());

-- Mỗi nhóm quyền (ban/khối) gắn một nhóm thẻ.
alter table public.position_groups
  add column if not exists card_theme_id uuid references public.card_themes (id) on delete set null;

-- Logo riêng cho từng thẻ (admin đặt), ưu tiên hơn logo của nhóm thẻ.
alter table public.member_cards
  add column if not exists logo_url text;

-- Mặc định: mỗi ban điều hành hiện có một nhóm thẻ, logo dùng logo hệ thống.
with groups as (
  select g.id,
         g.key,
         g.name,
         row_number() over (order by g.sort_order, g.name)::int as rn
    from public.position_groups g
   where exists (
     select 1 from public.positions p
      where p.group_id = g.id and p.card_style = 'executive'
   )
)
insert into public.card_themes (key, name, primary_color, dark_color, accent_color, sort_order)
select g.key || '-the',
       'Thẻ ' || g.name,
       (array['#279CD7','#0F766E','#7C3AED','#B45309','#BE123C','#1D4ED8'])[((g.rn - 1) % 6) + 1],
       (array['#1C4592','#115E59','#5B21B6','#92400E','#9F1239','#1E3A8A'])[((g.rn - 1) % 6) + 1],
       (array['#FFB020','#FBBF24','#F59E0B','#FCD34D','#FB7185','#60A5FA'])[((g.rn - 1) % 6) + 1],
       g.rn * 10
  from groups g
on conflict (key) do nothing;

update public.position_groups g
   set card_theme_id = t.id
  from public.card_themes t
 where t.key = g.key || '-the'
   and g.card_theme_id is null;
