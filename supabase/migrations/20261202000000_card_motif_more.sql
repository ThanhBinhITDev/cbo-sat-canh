-- CLB Thanh Niên Sát Cánh — mở rộng bảng màu & kiểu trang trí nền cho thẻ
alter table public.member_cards drop constraint if exists member_cards_motif_check;
alter table public.member_cards
  add constraint member_cards_motif_check
  check (motif in ('circles','dots','waves','grid','diagonal','solid','none','zebra','crosshatch','chevron','hexagon','bubbles','rays','confetti','mesh'));

alter table public.card_requests drop constraint if exists card_requests_motif_check;
alter table public.card_requests
  add constraint card_requests_motif_check
  check (motif in ('circles','dots','waves','grid','diagonal','solid','none','zebra','crosshatch','chevron','hexagon','bubbles','rays','confetti','mesh'));

alter table public.card_requests drop constraint if exists card_requests_palette_key_check;
alter table public.card_requests
  add constraint card_requests_palette_key_check
  check (palette_key in ('cbo','green','brown','purple','ocean','sunset','rose','teal','indigo','amber','slate','sky','mint','coral','plum','forest','sand','navy','cherry','graphite'));
