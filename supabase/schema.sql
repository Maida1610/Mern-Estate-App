-- Supabase: SQL Editor > New query > paste all > Run
create table public.users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  email text not null unique,
  password text not null,
  avatar text default 'https://lirp.cdn-website.com/f8a58d87/dms3rep/multi/opt/Headshot+placeholder+Motion+Mortgages-1920w.jpg',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  address text not null,
  regular_price numeric not null check (regular_price >= 0),
  discount_price numeric not null check (discount_price >= 0),
  bathrooms int not null,
  bedrooms int not null,
  furnished boolean not null default false,
  parking boolean not null default false,
  type text not null check (type in ('sale', 'rent')),
  offer boolean not null default false,
  image_urls text[] not null default '{}',
  user_ref uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create index listings_user_ref_idx on public.listings (user_ref);
create index listings_created_at_idx on public.listings (created_at desc);
create index listings_type_idx on public.listings (type);

-- Only the Express API (service_role key) may touch these tables.
-- RLS is ON with no policies, so the public anon key cannot read or write anything.
alter table public.users enable row level security;
alter table public.listings enable row level security;

create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger users_touch before update on public.users for each row execute function public.touch_updated_at();
create trigger listings_touch before update on public.listings for each row execute function public.touch_updated_at();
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
