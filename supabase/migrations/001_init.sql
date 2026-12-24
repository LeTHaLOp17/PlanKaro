-- PlanKaro Supabase Schema (v1)
-- Local-first planner + Telegram Bot reminders + Reels/Ideas Inbox

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Core planner items (tasks, events, registrations, linkedin, workout, medicine, assignments)
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('task','event','registration','linkedin','workout','medicine','water','assignment')),
  title text not null,
  notes text,
  due_at timestamptz not null,
  repeat_rule text not null default 'none' check (repeat_rule in ('none','daily','weekdays','weekends','weekly')),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  status text not null default 'active' check (status in ('active','done','skipped','archived')),
  important boolean not null default false,
  location text,
  registration_url text,
  registration_fee_inr integer,
  registration_done boolean default false,
  linkedin_stage text check (linkedin_stage in ('idea','draft','scheduled','posted')),
  dose text,
  days_of_week smallint[],
  followup_count integer not null default 0,
  last_reminded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_items_due_active
  on public.items (due_at)
  where deleted_at is null and status = 'active';

create trigger trg_items_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- 2. Append-only idempotent completion history
create table if not exists public.completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  scheduled_for timestamptz not null,
  action text not null check (action in ('done','skipped','snoozed')),
  acted_at timestamptz not null default now(),
  unique (item_id, scheduled_for, action)
);

-- 3. Captures inbox (Telegram forwarded messages, Reel links, voice/notes)
create table if not exists public.captures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null default 'telegram' check (source in ('manual','telegram','reel','voice')),
  source_message_id text,
  text text not null,
  url text,
  note text,
  suggested_type text,
  suggested_due_at timestamptz,
  status text not null default 'inbox' check (status in ('inbox','saved','discarded')),
  created_at timestamptz not null default now(),
  unique (user_id, source, source_message_id)
);

-- 4. Telegram & reminder settings per user
create table if not exists public.bot_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  telegram_chat_id bigint unique,
  timezone text not null default 'Asia/Kolkata',
  sleep_start_hour smallint not null default 23 check (sleep_start_hour between 0 and 23),
  sleep_end_hour smallint not null default 7 check (sleep_end_hour between 0 and 23),
  followup_interval_minutes smallint not null default 10,
  max_followups smallint not null default 3,
  updated_at timestamptz not null default now()
);

create trigger trg_bot_settings_updated_at
  before update on public.bot_settings
  for each row execute function public.set_updated_at();

-- Row Level Security (RLS): each user accesses only their own rows
alter table public.items enable row level security;
alter table public.completions enable row level security;
alter table public.captures enable row level security;
alter table public.bot_settings enable row level security;

create policy "items_owner_all" on public.items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "completions_owner_all" on public.completions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "captures_owner_all" on public.captures
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "bot_settings_owner_all" on public.bot_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
