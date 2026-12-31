-- ----------------------------------------------------------------------------
-- Đếm lượt truy cập (page views) cho trang công khai + /feed.
-- Chỉ ghi nhận ở phía máy chủ (proxy.ts) qua service_role / RPC record_page_view.
-- Không lưu IP thô — chỉ hash để phân biệt khách trong ngày.
-- ----------------------------------------------------------------------------

create table if not exists public.page_views (
  id          bigint generated always as identity primary key,
  path        text not null,
  referrer    text,
  is_bot      boolean not null default false,
  visitor     text not null default '',
  created_at  timestamptz not null default now()
);

create index if not exists page_views_created_idx on public.page_views (created_at desc);
create index if not exists page_views_path_idx on public.page_views (path);

alter table public.page_views enable row level security;

-- Chỉ staff đọc được số liệu tổng hợp; ghi thì qua RPC (security definer).
drop policy if exists "page_views select admin" on public.page_views;
create policy "page_views select admin" on public.page_views
  for select using (public.is_staff());

grant usage on schema public to anon, authenticated;
grant select on public.page_views to authenticated;
grant all on public.page_views to service_role;

-- RPC ghi nhận 1 lượt xem: chạy security definer để anon/authenticated gọi được.
-- Chặn trang quản trị và các đường dẫn nội bộ trong hàm để không cần trust client.
create or replace function public.record_page_view(
  p_path text,
  p_referrer text default null,
  p_visitor text default ''
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  p text;
  ref text;
  vis text;
begin
  p := left(coalesce(p_path, '/'), 300);
  ref := left(coalesce(p_referrer, ''), 500);
  vis := left(coalesce(p_visitor, ''), 100);

  -- Không ghi trang quản trị, API, file tĩnh, hay đường dẫn rỗng.
  if p is null or p = '' then return; end if;
  if p like '/admin%' or p like '/dang-nhap%' or p like '/api%'
     or p like '/_next%' or p like '/__openclaw__%' then return; end if;

  insert into public.page_views (path, referrer, visitor)
  values (p, nullif(ref, ''), vis);
end;
$$;

revoke all on function public.record_page_view(text, text, text) from public;
grant execute on function public.record_page_view(text, text, text) to anon, authenticated;

-- RPC tổng hợp cho dashboard (chỉ staff gọi được).
create or replace function public.page_view_stats()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  result json;
begin
  if not public.is_staff() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  with daily as (
    select
      (created_at at time zone 'Asia/Ho_Chi_Minh')::date as day,
      count(*)::int as views,
      count(distinct visitor)::int as visitors
    from public.page_views
    where not is_bot and created_at >= (now() at time zone 'Asia/Ho_Chi_Minh')::date - interval '29 days'
    group by 1
  ),
  tops as (
    select path, count(*)::int as views
    from public.page_views
    where not is_bot and created_at >= now() - interval '30 days'
    group by 1
    order by 2 desc
    limit 8
  )
  select json_build_object(
    'today', (select count(*)::int from public.page_views
              where not is_bot and (created_at at time zone 'Asia/Ho_Chi_Minh')::date = (now() at time zone 'Asia/Ho_Chi_Minh')::date),
    'todayVisitors', (select count(distinct visitor)::int from public.page_views
              where not is_bot and (created_at at time zone 'Asia/Ho_Chi_Minh')::date = (now() at time zone 'Asia/Ho_Chi_Minh')::date),
    'last7', (select count(*)::int from public.page_views where not is_bot and created_at >= now() - interval '7 days'),
    'last30', (select count(*)::int from public.page_views where not is_bot and created_at >= now() - interval '30 days'),
    'daily', coalesce((select json_agg(json_build_object('day', day, 'views', views, 'visitors', visitors) order by day) from daily), '[]'::json),
    'top', coalesce((select json_agg(json_build_object('path', path, 'views', views) order by views desc) from tops), '[]'::json)
  ) into result;

  return result;
end;
$$;

revoke all on function public.page_view_stats() from public;
grant execute on function public.page_view_stats() to authenticated;

notify pgrst, 'reload schema';
