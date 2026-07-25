-- Run this in the Supabase SQL editor to create the RSVPs table.

create extension if not exists "pgcrypto";

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null check (status in ('coming', 'maybe', 'declined')),
  guest_count integer null,
  edit_token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint guest_count_when_coming check (
    (status = 'coming' and guest_count is not null and guest_count >= 1)
    or (status in ('maybe', 'declined') and guest_count is null)
  )
);

create index if not exists rsvps_updated_at_idx on public.rsvps (updated_at desc);

-- Server uses the service role key; no public policies needed.
alter table public.rsvps enable row level security;
