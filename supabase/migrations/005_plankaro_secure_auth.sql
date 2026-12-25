-- PlanKaro Hardened Security & Auth Migration (v5)
-- Strictly scopes every planner state row to its authenticated owner (auth.uid()).
-- Run this in your Supabase Dashboard -> SQL Editor.

create table if not exists public.plankaro_states (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enforce strict row-level security
alter table public.plankaro_states enable row level security;
alter table public.plankaro_states force row level security;

-- Drop any legacy or permissive policies
drop policy if exists "Personal workspace read" on public.plankaro_states;
drop policy if exists "Personal workspace write" on public.plankaro_states;
drop policy if exists "Personal workspace update" on public.plankaro_states;
drop policy if exists "Users read own planner state" on public.plankaro_states;
drop policy if exists "Users insert own planner state" on public.plankaro_states;
drop policy if exists "Users update own planner state" on public.plankaro_states;
drop policy if exists "Users delete own planner state" on public.plankaro_states;

-- Only the signed-in owner can read, insert, update, or delete their own row
create policy "Users read own planner state"
  on public.plankaro_states
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users insert own planner state"
  on public.plankaro_states
  for insert
  to authenticated
  with check (auth.uid() = user_id and id = auth.uid()::text);

create policy "Users update own planner state"
  on public.plankaro_states
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and id = auth.uid()::text);

create policy "Users delete own planner state"
  on public.plankaro_states
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Guard against accidental oversized JSON payloads (> 5 MB)
alter table public.plankaro_states
  drop constraint if exists plankaro_states_payload_limit;
alter table public.plankaro_states
  add constraint plankaro_states_payload_limit
  check (octet_length(data::text) < 5242880);

-- Auto-stamp updated_at on every write
create or replace function public.set_plankaro_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_plankaro_states_updated_at on public.plankaro_states;
create trigger trg_plankaro_states_updated_at
  before update on public.plankaro_states
  for each row execute function public.set_plankaro_updated_at();

create index if not exists idx_plankaro_states_user_id
  on public.plankaro_states (user_id);
