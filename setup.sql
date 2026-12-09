-- Run once in the Supabase SQL Editor. Each account owns its own warehouse.
create table public.warehouse_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0 check (revision >= 0),
  state jsonb not null
);

alter table public.warehouse_state enable row level security;
revoke all on public.warehouse_state from public, anon, authenticated;
grant select, insert, update on public.warehouse_state to authenticated;

create policy "Read own warehouse"
  on public.warehouse_state for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Create own warehouse"
  on public.warehouse_state for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Update own warehouse"
  on public.warehouse_state for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
