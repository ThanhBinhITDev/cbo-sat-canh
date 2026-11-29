alter table public.card_requests add column if not exists client_key text;

-- Mỗi thiết bị chỉ có một yêu cầu; gửi lại sẽ cập nhật dòng cũ.
-- Dùng constraint thay vì partial index để PostgREST on_conflict nhận diện được.
drop index if exists public.card_requests_client_key_key;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'card_requests_client_key_key'
      and conrelid = 'public.card_requests'::regclass
  ) then
    alter table public.card_requests
      add constraint card_requests_client_key_key unique (client_key);
  end if;
end $$;

notify pgrst, 'reload schema';
