-- Hobby Barbershop, migration 1 of 3: tables, constraints, triggers.
-- Run migrations in order: 1 schema, 2 booking functions, 3 security.

create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('customer', 'admin');
create type public.appointment_status as enum ('confirmed', 'cancelled', 'completed', 'no_show');

-- ---------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user. `role` is only ever changed in the SQL editor.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  phone text not null default '' check (char_length(phone) <= 30),
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- True when the signed-in user is an admin. SECURITY DEFINER so policies can
-- read profiles without recursing into the profiles policies.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Create a profile for every new sign-up. The role is never read from user
-- metadata, because users can edit their own metadata.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 100));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any users that already exist.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- shop_settings: a single row (id is always true)
-- ---------------------------------------------------------------------------
create table public.shop_settings (
  id boolean primary key default true check (id),
  shop_name text not null default 'Hobby Barbershop',
  city text not null default '',
  address_line1 text not null default '',
  address_line2 text not null default '',
  phone text not null default '',
  email text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  hero_image_path text,
  about_image_path text,
  timezone text not null default 'America/New_York',
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  slot_interval_minutes int not null default 15
    check (slot_interval_minutes in (5, 10, 15, 20, 30, 60)),
  booking_lead_minutes int not null default 60 check (booking_lead_minutes >= 0),
  booking_window_days int not null default 60 check (booking_window_days between 1 and 365),
  cancel_cutoff_minutes int not null default 120 check (cancel_cutoff_minutes >= 0),
  updated_at timestamptz not null default now()
);

-- Reject an unknown time zone name before it can break availability queries.
create function public.validate_shop_settings()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform now() at time zone new.timezone;
  return new;
end;
$$;

create trigger shop_settings_validate
  before insert or update on public.shop_settings
  for each row execute function public.validate_shop_settings();

create trigger shop_settings_set_updated_at
  before update on public.shop_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- business_hours: weekday 0 = Sunday ... 6 = Saturday, in the shop time zone
-- ---------------------------------------------------------------------------
create table public.business_hours (
  weekday smallint primary key check (weekday between 0 and 6),
  is_closed boolean not null default false,
  opens_at time not null default '09:00',
  closes_at time not null default '18:00',
  check (is_closed or opens_at < closes_at)
);

-- ---------------------------------------------------------------------------
-- services and barbers
-- ---------------------------------------------------------------------------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 300),
  price_cents int not null check (price_cents >= 0),
  duration_minutes int not null check (duration_minutes between 5 and 480),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create table public.barbers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  bio text not null default '' check (char_length(bio) <= 500),
  photo_path text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- gallery_items: image_path is a path inside the public `media` storage bucket
-- ---------------------------------------------------------------------------
create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  caption text not null default '' check (char_length(caption) <= 120),
  alt text not null default '' check (char_length(alt) <= 200),
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- appointments
-- The exclusion constraints are what make double-booking impossible, even when
-- two people book the same slot in the same millisecond.
-- ---------------------------------------------------------------------------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles (id) on delete set null,
  barber_id uuid not null references public.barbers (id) on delete restrict,
  service_id uuid not null references public.services (id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.appointment_status not null default 'confirmed',
  -- Price at the time of booking, so later price changes do not rewrite history.
  price_cents int not null check (price_cents >= 0),
  notes text not null default '' check (char_length(notes) <= 500),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),

  constraint appointments_no_barber_overlap
    exclude using gist (
      barber_id with =,
      tstzrange(starts_at, ends_at, '[)') with &&
    ) where (status = 'confirmed'),

  -- A customer cannot be in two places at once either.
  constraint appointments_no_customer_overlap
    exclude using gist (
      customer_id with =,
      tstzrange(starts_at, ends_at, '[)') with &&
    ) where (status = 'confirmed')
);

create index appointments_customer_starts_idx on public.appointments (customer_id, starts_at);
create index appointments_starts_idx on public.appointments (starts_at);

create trigger appointments_set_updated_at
  before update on public.appointments
  for each row execute function public.set_updated_at();