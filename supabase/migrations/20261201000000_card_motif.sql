-- CLB Thanh Niên Sát Cánh — thêm kiểu trang trí nền (motif) cho thẻ nhân viên
alter table public.member_cards
  add column if not exists motif text not null default 'circles';

alter table public.card_requests
  add column if not exists motif text not null default 'circles';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'member_cards_motif_check'
  ) then
    alter table public.member_cards
      add constraint member_cards_motif_check
      check (motif in ('circles', 'dots', 'waves', 'grid', 'diagonal', 'solid', 'none'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'card_requests_motif_check'
  ) then
    alter table public.card_requests
      add constraint card_requests_motif_check
      check (motif in ('circles', 'dots', 'waves', 'grid', 'diagonal', 'solid', 'none'));
  end if;
end $$;
-- Mở rộng bảng màu cho card_requests (thêm 8 palette mới)
alter table public.card_requests drop constraint if exists card_requests_palette_key_check;
alter table public.card_requests
  add constraint card_requests_palette_key_check
  check (palette_key in ('cbo','green','brown','purple','ocean','sunset','rose','teal','indigo','amber','slate','sky'));
