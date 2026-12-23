-- ----------------------------------------------------------------------------
-- Thứ tự ưu tiên của đối tác là duy nhất trong mỗi nhóm.
-- 1) Chuẩn hoá các giá trị sort_order đang trùng (giữ nguyên thứ tự tăng dần).
-- 2) Đặt ràng buộc duy nhất (group, sort_order).
-- ----------------------------------------------------------------------------

with ranked as (
  select
    id,
    row_number() over (
      partition by "group"
      order by sort_order, name, id
    ) as rn
  from public.partners
)
update public.partners p
set sort_order = r.rn
from ranked r
where p.id = r.id;

create unique index if not exists partners_group_sort_order_key
  on public.partners ("group", sort_order);
