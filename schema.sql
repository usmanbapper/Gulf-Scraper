-- Gulf Teaching Jobs: private single-user database
-- Run this in Supabase SQL Editor.
-- IMPORTANT: Disable public sign-ups in Authentication settings.
-- Create your own user manually in Authentication > Users.

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  school text not null,
  country text not null check (country in ('UAE','Saudi Arabia')),
  city text,
  subject text,
  level text,
  posted_at date,
  closing_date date,
  salary text,
  qualification text,
  experience text,
  visa_status text default 'Not stated by school',
  application_url text,
  description text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  source_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, job_id)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  status text not null default 'interested' check (status in ('interested','applied','interview','rejected','offer')),
  notes text,
  created_at timestamptz not null default now(),
  unique(user_id, job_id)
);

alter table public.jobs enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.applications enable row level security;

-- Only authenticated users can read verified vacancies.
create policy "Authenticated users read verified jobs"
on public.jobs for select to authenticated
using (verification_status = 'verified');

-- Keep job creation/admin operations restricted to your own authenticated account.
-- Replace YOUR_AUTH_USER_UUID with your user ID from Authentication > Users.
create policy "Owner manages jobs"
on public.jobs for all to authenticated
using (auth.uid() = 'YOUR_AUTH_USER_UUID'::uuid)
with check (auth.uid() = 'YOUR_AUTH_USER_UUID'::uuid);

create policy "Users manage own saved jobs"
on public.saved_jobs for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage own applications"
on public.applications for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update, delete on public.jobs to authenticated;
grant select, insert, update, delete on public.saved_jobs to authenticated;
grant select, insert, update, delete on public.applications to authenticated;
