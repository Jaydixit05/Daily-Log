-- DailyLog Cloud Sync Schema (Supabase Postgres)
-- Run this in Supabase SQL Editor (or via MCP migration once your project is created).

create table if not exists public.user_dailylog (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security so each user can only access their own row
alter table public.user_dailylog enable row level security;

drop policy if exists "Users can read own dailylog" on public.user_dailylog;
create policy "Users can read own dailylog"
  on public.user_dailylog
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own dailylog" on public.user_dailylog;
create policy "Users can insert own dailylog"
  on public.user_dailylog
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own dailylog" on public.user_dailylog;
create policy "Users can update own dailylog"
  on public.user_dailylog
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own dailylog" on public.user_dailylog;
create policy "Users can delete own dailylog"
  on public.user_dailylog
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Auto-update updated_at on every row update
create or replace function public.handle_user_dailylog_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_user_dailylog_updated_at on public.user_dailylog;
create trigger set_user_dailylog_updated_at
  before update on public.user_dailylog
  for each row
  execute function public.handle_user_dailylog_updated_at();

-- Enable Realtime updates for phone <-> laptop live sync
alter publication supabase_realtime add table public.user_dailylog;
