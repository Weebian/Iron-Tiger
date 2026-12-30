create table public.items (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
-- No policies on purpose: only the server's secret key can reach the data.
alter table public.items enable row level security;
revoke all on public.items from anon, authenticated;
grant select, insert, update, delete on public.items to service_role;

-- Safety net: keep the previous copy of anything changed or deleted.
create table public.items_history (
  n bigint generated always as identity primary key,
  id text not null,
  data jsonb not null,
  replaced_at timestamptz not null default now()
);
alter table public.items_history enable row level security;
revoke all on public.items_history from anon, authenticated;
create function public.keep_history() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.items_history (id, data) values (old.id, old.data);
  return coalesce(new, old);
end $$;
create trigger items_keep_history before update or delete on public.items
for each row execute function public.keep_history();

-- To bring back a deleted item, replace THE_ID and run:
-- insert into public.items (id, data)
-- select id, data from public.items_history where id = 'THE_ID' order by n desc limit 1;
