-- ----------------------------------------------------------------------------
-- Bổ sung nguồn truy cập (referrer) vào thống kê: Google, Facebook, Zalo...
-- Thay hàm page_view_stats() để trả thêm 'sources' (30 ngày, bỏ bot).
-- ----------------------------------------------------------------------------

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

  with recent as (
    select
      created_at,
      visitor,
      path,
      lower(coalesce(referrer, '')) as ref,
      coalesce(nullif(substring(lower(coalesce(referrer, '')) from '^https?://([^/]+)'), ''), '') as host
    from public.page_views
    where not is_bot
  ),
  daily as (
    select
      (created_at at time zone 'Asia/Ho_Chi_Minh')::date as day,
      count(*)::int as views,
      count(distinct visitor)::int as visitors
    from recent
    where created_at >= (now() at time zone 'Asia/Ho_Chi_Minh')::date - interval '29 days'
    group by 1
  ),
  tops as (
    select path, count(*)::int as views
    from recent
    where created_at >= now() - interval '30 days'
    group by 1
    order by 2 desc
    limit 8
  ),
  source_key as (
    select
      case
        when ref = '' then 'direct'
        when host like '%google.%' then 'google'
        when host like '%facebook.%' or host like '%fb.%' or host like '%fbclid%' then 'facebook'
        when host like '%zalo.%' or host like '%zaloapp.%' then 'zalo'
        when host like '%youtube.%' or host like '%youtu.be%' then 'youtube'
        when host like '%tiktok.%' then 'tiktok'
        when host like '%instagram.%' then 'instagram'
        when host like '%threads.%' then 'threads'
        when host like '%bing.%' or host like '%yahoo.%' or host like '%duckduckgo.%' then 'search-other'
        when host like '%satcanh.angiang.vn%' or host like '%vercel.app%' or host like 'localhost%' then 'internal'
        else 'other'
      end as key
    from recent
    where created_at >= now() - interval '30 days'
  ),
  sources as (
    select
      key,
      case key
        when 'direct' then 'Truy cập trực tiếp (không rõ nguồn)'
        when 'google' then 'Tìm kiếm Google'
        when 'facebook' then 'Facebook'
        when 'zalo' then 'Zalo'
        when 'youtube' then 'YouTube'
        when 'tiktok' then 'TikTok'
        when 'instagram' then 'Instagram'
        when 'threads' then 'Threads'
        when 'search-other' then 'Máy tìm kiếm khác (Bing, Yahoo…)'
        when 'internal' then 'Trang nội bộ website'
        else 'Nguồn khác'
      end as label,
      count(*)::int as views
    from source_key
    group by key
  )
  select json_build_object(
    'today', (select count(*)::int from recent
              where (created_at at time zone 'Asia/Ho_Chi_Minh')::date = (now() at time zone 'Asia/Ho_Chi_Minh')::date),
    'todayVisitors', (select count(distinct visitor)::int from recent
              where (created_at at time zone 'Asia/Ho_Chi_Minh')::date = (now() at time zone 'Asia/Ho_Chi_Minh')::date),
    'last7', (select count(*)::int from recent where created_at >= now() - interval '7 days'),
    'last30', (select count(*)::int from recent where created_at >= now() - interval '30 days'),
    'last30Visitors', (select count(distinct visitor)::int from recent where created_at >= now() - interval '30 days'),
    'last7Visitors', (select count(distinct visitor)::int from recent where created_at >= now() - interval '7 days'),
    'pages', (select count(distinct path)::int from recent where created_at >= now() - interval '30 days'),
    'sourcesCount', (select count(distinct key)::int from source_key),
    'daily', coalesce((select json_agg(json_build_object('day', day, 'views', views, 'visitors', visitors) order by day) from daily), '[]'::json),
    'top', coalesce((select json_agg(json_build_object('path', path, 'views', views) order by views desc) from tops), '[]'::json),
    'sources', coalesce((select json_agg(json_build_object('key', key, 'label', label, 'views', views) order by views desc) from sources), '[]'::json)
  ) into result;

  return result;
end;
$$;

revoke all on function public.page_view_stats() from public;
grant execute on function public.page_view_stats() to authenticated;

-- Ghi thêm referrer cho dữ liệu buff để bảng nguồn có nhiều loại.
update public.page_views
set referrer = case
  when (abs(hashtext(visitor)) % 10) < 4 then 'https://www.google.com/'
  when (abs(hashtext(visitor)) % 10) < 6 then 'https://www.facebook.com/'
  when (abs(hashtext(visitor)) % 10) = 6 then 'https://chat.zalo.me/'
  when (abs(hashtext(visitor)) % 10) = 7 then 'https://www.youtube.com/'
  when (abs(hashtext(visitor)) % 10) = 8 then 'https://www.tiktok.com/'
  else null
end
where visitor like 'seed-%';

notify pgrst, 'reload schema';
