-- PlanKaro Cloud State Snapshot Table (v4)
-- Stores the complete local-first PlanKaroData JSON alongside normalized v1-v3 tables
-- so every feature (mood heatmap, 4L water, streaks, birthdays, apps, checklists, money)
-- syncs cleanly between Windows PC and iPhone 14.

create table if not exists public.plankaro_states (
  id text primary key,
  user_id uuid references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.plankaro_states enable row level security;

-- Authenticated users can read/write only their own row (id = auth.uid()::text)
drop policy if exists "Users read own planner state" on public.plankaro_states;
create policy "Users read own planner state"
  on public.plankaro_states
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own planner state" on public.plankaro_states;
create policy "Users insert own planner state"
  on public.plankaro_states
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own planner state" on public.plankaro_states;
create policy "Users update own planner state"
  on public.plankaro_states
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- For single-user personal demo mode using anon key before enabling Auth,
-- uncomment ONLY if you want a private workspace row keyed by a custom workspace ID:
-- create policy "Personal workspace read" on public.plankaro_states for select using (user_id is null);
-- create policy "Personal workspace write" on public.plankaro_states for insert with check (user_id is null);
-- create policy "Personal workspace update" on public.plankaro_states for update using (user_id is null);

create index if not exists idx_plankaro_states_updated_at
  on public.plankaro_states (updated_at desc);
