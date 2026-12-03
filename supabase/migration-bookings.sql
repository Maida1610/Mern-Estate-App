-- Run this ONCE in Supabase > SQL Editor (you already ran schema.sql before).
-- Adds: sold/rented status for listings, and the bookings table.

alter table public.listings
  add column if not exists status text not null default 'available'
  check (status in ('available', 'sold'));

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  message text,
  status text not null default 'active' check (status in ('active', 'cancelled')),
  created_at timestamptz not null default now());

-- one active booking per user per property
create unique index if not exists bookings_one_active on public.bookings (listing_id, user_id) where status = 'active';
create index if not exists bookings_user_idx on public.bookings (user_id);

alter table public.bookings enable row level security; -- only the Express API (service_role) can use it
