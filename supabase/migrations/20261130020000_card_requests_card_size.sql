alter table public.card_requests
  add column if not exists card_size text not null default 'standard'
  check (card_size in ('standard', 'large'));

notify pgrst, 'reload schema';
