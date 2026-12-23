-- =============================================================================
-- Intizom: Qurilishi — Phase 2 Supabase PostgreSQL Schema & RLS Policies
-- Run this entire script inside: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. Helper trigger function to maintain updated_at automatically
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 2. Tasks / Daily Habits table (matches src/types/index.ts `Task`)
create table if not exists public.tasks (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null check (category in ('body', 'spirit', 'mind', 'craft')),
  icon text not null,
  target_label text,
  sort_order integer not null default 0,
  created_at date not null default current_date,
  archived boolean not null default false,
  reminder_time text,
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_tasks_user_sort on public.tasks (user_id, sort_order);

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.handle_updated_at();

-- 3. Daily Task Logs table (matches src/types/index.ts `TaskLog`)
create table if not exists public.task_logs (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id text not null,
  log_date date not null,
  status text not null check (status in ('green', 'yellow', 'red')),
  qazo_recovered smallint check (qazo_recovered in (1, 2)),
  note text,
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id),
  unique (user_id, task_id, log_date),
  foreign key (user_id, task_id) references public.tasks(user_id, id) on delete cascade
);

create index if not exists idx_task_logs_user_date on public.task_logs (user_id, log_date desc);
create index if not exists idx_task_logs_user_task on public.task_logs (user_id, task_id, log_date desc);

drop trigger if exists trg_task_logs_updated_at on public.task_logs;
create trigger trg_task_logs_updated_at
  before update on public.task_logs
  for each row execute function public.handle_updated_at();

-- 4. User Settings & Shuffle Bag State table (matches `AppSettings` + `shuffleBags`)
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text not null default 'uz' check (language in ('uz', 'ru', 'en')),
  chart_mode text not null default 'area' check (chart_mode in ('area', 'candle')),
  timeframe_days integer not null default 14 check (timeframe_days in (7, 14, 30, 90)),
  shuffle_bags jsonb not null default '{}'::jsonb,
  reminder_enabled boolean not null default false,
  reminder_time text not null default '21:00',
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_user_settings_updated_at on public.user_settings;
create trigger trg_user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- 5. Row Level Security (RLS) — Strictly isolated per authenticated user
-- =============================================================================

alter table public.tasks enable row level security;
alter table public.task_logs enable row level security;
alter table public.user_settings enable row level security;

-- Tasks policies
drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own"
  on public.tasks for select
  using (auth.uid() = user_id);

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own"
  on public.tasks for insert
  with check (auth.uid() = user_id);

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own"
  on public.tasks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- Task logs policies
drop policy if exists "task_logs_select_own" on public.task_logs;
create policy "task_logs_select_own"
  on public.task_logs for select
  using (auth.uid() = user_id);

drop policy if exists "task_logs_insert_own" on public.task_logs;
create policy "task_logs_insert_own"
  on public.task_logs for insert
  with check (auth.uid() = user_id);

drop policy if exists "task_logs_update_own" on public.task_logs;
create policy "task_logs_update_own"
  on public.task_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "task_logs_delete_own" on public.task_logs;
create policy "task_logs_delete_own"
  on public.task_logs for delete
  using (auth.uid() = user_id);

-- User settings policies
drop policy if exists "user_settings_select_own" on public.user_settings;
create policy "user_settings_select_own"
  on public.user_settings for select
  using (auth.uid() = user_id);

drop policy if exists "user_settings_insert_own" on public.user_settings;
create policy "user_settings_insert_own"
  on public.user_settings for insert
  with check (auth.uid() = user_id);

drop policy if exists "user_settings_update_own" on public.user_settings;
create policy "user_settings_update_own"
  on public.user_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_settings_delete_own" on public.user_settings;
create policy "user_settings_delete_own"
  on public.user_settings for delete
  using (auth.uid() = user_id);
