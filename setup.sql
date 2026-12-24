-- Run once in Supabase: SQL Editor > New query > paste > Run
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  weight numeric,
  height numeric,
  data jsonb,
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "own data" on public.profiles for all to authenticated
using (auth.uid() = id) with check (auth.uid() = id);

grant select, insert, update, delete on public.profiles to authenticated;
