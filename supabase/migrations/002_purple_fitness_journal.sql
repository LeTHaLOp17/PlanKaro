-- PlanKaro Schema Migration v2
-- Adds: 1L bottle water logs, walking steps, running (distance, time, pace),
--       daily journal entries, and assignment course metadata.

-- 1. Add course column to items for assignments
alter table public.items
  add column if not exists course text;

-- 2. Water logs (tracked in milliliters for exact integer accuracy; 1000 ml = 1L bottle)
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  amount_ml integer not null check (amount_ml > 0 and amount_ml <= 5000),
  created_at timestamptz not null default now()
);

create index if not exists idx_water_logs_user_date
  on public.water_logs (user_id, log_date);

-- 3. Daily walking step logs
create table if not exists public.step_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  steps integer not null default 0 check (steps >= 0),
  goal_steps integer not null default 10000 check (goal_steps > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create trigger trg_step_logs_updated_at
  before update on public.step_logs
  for each row execute function public.set_updated_at();

-- 4. Running logs (distance, duration, auto-computed pace in min/km)
create table if not exists public.run_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  run_at timestamptz not null default now(),
  distance_km numeric(6, 2) not null check (distance_km > 0),
  duration_minutes numeric(6, 2) not null check (duration_minutes > 0),
  pace_min_per_km numeric(6, 2) generated always as (duration_minutes / distance_km) stored,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_run_logs_user_date
  on public.run_logs (user_id, run_at desc);

-- 5. Daily journal entries
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  mood text not null check (mood in ('great','good','okay','low','stressed')),
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_journal_user_date
  on public.journal_entries (user_id, entry_date desc);

create trigger trg_journal_entries_updated_at
  before update on public.journal_entries
  for each row execute function public.set_updated_at();

-- 6. Extend bot_settings with hydration & fitness goals
alter table public.bot_settings
  add column if not exists bottle_size_ml integer not null default 1000,
  add column if not exists daily_water_goal_ml integer not null default 3000,
  add column if not exists daily_step_goal integer not null default 10000;

-- Row Level Security (RLS) on every new table
alter table public.water_logs enable row level security;
alter table public.step_logs enable row level security;
alter table public.run_logs enable row level security;
alter table public.journal_entries enable row level security;

create policy "water_logs_owner_all" on public.water_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "step_logs_owner_all" on public.step_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "run_logs_owner_all" on public.run_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "journal_entries_owner_all" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
