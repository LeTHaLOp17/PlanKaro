-- PlanKaro Schema Migration v3
-- Adds: Money / Safe-to-Spend (integer paise), Savings Goals, Trips & Packing Lists,
--       and Purchases / Wishlist tracking. All protected by Row Level Security.

-- 1. Expenses (amount_paise uses integer paise for exact INR math; 100 paise = ₹1)
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  expense_date date not null default current_date,
  amount_paise integer not null check (amount_paise > 0),
  category text not null check (category in ('food','travel','shopping','bills','health','fun','study','other')),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_expenses_user_date
  on public.expenses (user_id, expense_date desc);

-- 2. Monthly budget & savings goal per user
create table if not exists public.budget_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_budget_paise integer not null default 1500000 check (monthly_budget_paise >= 0),
  savings_goal_name text not null default 'Trip Fund',
  savings_goal_paise integer not null default 2000000,
  savings_current_paise integer not null default 0,
  updated_at timestamptz not null default now()
);

create trigger trg_budget_settings_updated_at
  before update on public.budget_settings
  for each row execute function public.set_updated_at();

-- 3. Trips & categorized packing checklists
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  destination text not null,
  start_date date not null,
  end_date date not null,
  budget_paise integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.packing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null references public.trips(id) on delete cascade,
  label text not null,
  category text not null check (category in ('essentials','clothes','tech','health','toiletries')),
  packed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Purchases / Shopping wishlist
create table if not exists public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'General',
  estimated_price_paise integer not null default 0,
  priority text not null default 'need' check (priority in ('need','want')),
  bought boolean not null default false,
  note text,
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.expenses enable row level security;
alter table public.budget_settings enable row level security;
alter table public.trips enable row level security;
alter table public.packing_items enable row level security;
alter table public.purchase_items enable row level security;

create policy "expenses_owner_all" on public.expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "budget_settings_owner_all" on public.budget_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "trips_owner_all" on public.trips
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "packing_items_owner_all" on public.packing_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "purchase_items_owner_all" on public.purchase_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
