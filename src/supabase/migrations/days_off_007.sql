-- Hobby Barbershop, migration 7: days off and holidays.
--
-- A closure blocks whole calendar days (in the shop time zone) for either the
-- whole shop (barber_id is null) or one barber. Customers cannot book those
-- days. Bookings that already exist are NOT cancelled automatically: the admin
-- sees how many are affected and decides what to do with each.
--
-- The table is closed to the API completely. Everything goes through the
-- functions below, so a barber's private reason ("sick") is never exposed.
--
-- Run after migrations 1 to 6.

create table public.shop_closures (
  id uuid primary key default gen_random_uuid(),
  starts_on date not null,
  ends_on date not null,
  -- null = the whole shop. Deleting a barber removes their days off too.
  barber_id uuid references public.barbers (id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 100),
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on),
  check (ends_on - starts_on <= 365)
);

create index shop_closures_dates_idx on public.shop_closures (starts_on, ends_on);

-- Supabase gives every new table to anon and authenticated by default.
-- Take it back: no policies and no grants means no direct access at all.
alter table public.shop_closures enable row level security;
revoke all on public.shop_closures from anon, authenticated;

-- ---------------------------------------------------------------------------
-- _open_slots: the one place that decides which start times are free.
-- It takes a duration (not a service) and can ignore one appointment, which
-- rescheduling needs so a booking never blocks its own move. Not callable
-- from the API; the public functions below call it.
-- ---------------------------------------------------------------------------
create function public._open_slots(
  p_barber_id uuid,
  p_duration_minutes int,
  p_date date,
  p_exclude_appointment uuid
)
returns setof timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_settings public.shop_settings;
  v_hours public.business_hours;
begin
  select * into v_settings from public.shop_settings limit 1;
  if not found then
    return;
  end if;

  -- Too far ahead.
  if p_date > (now() at time zone v_settings.timezone)::date + v_settings.booking_window_days then
    return;
  end if;

  if not exists (select 1 from public.barbers where id = p_barber_id and is_active) then
    return;
  end if;

  select * into v_hours
  from public.business_hours
  where weekday = extract(dow from p_date)::int;
  if not found or v_hours.is_closed then
    return;
  end if;

  -- A holiday for the whole shop, or a day off for this barber.
  if exists (
    select 1
    from public.shop_closures c
    where p_date between c.starts_on and c.ends_on
      and (c.barber_id is null or c.barber_id = p_barber_id)
  ) then
    return;
  end if;

  return query
  select s.slot
  from generate_series(
         (p_date + v_hours.opens_at) at time zone v_settings.timezone,
         ((p_date + v_hours.closes_at) at time zone v_settings.timezone)
           - make_interval(mins => p_duration_minutes),
         make_interval(mins => v_settings.slot_interval_minutes)
       ) as s(slot)
  where s.slot >= now() + make_interval(mins => v_settings.booking_lead_minutes)
    and not exists (
      select 1
      from public.appointments a
      where a.barber_id = p_barber_id
        and a.status = 'confirmed'
        and a.id is distinct from p_exclude_appointment
        and tstzrange(a.starts_at, a.ends_at, '[)')
            && tstzrange(s.slot, s.slot + make_interval(mins => p_duration_minutes), '[)')
    )
  order by s.slot;
end;
$$;

revoke all on function public._open_slots(uuid, int, date, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- get_available_slots keeps its signature and now delegates, so book_appointment
-- (which calls it) respects days off without any change.
-- ---------------------------------------------------------------------------
create or replace function public.get_available_slots(
  p_barber_id uuid,
  p_service_id uuid,
  p_date date
)
returns setof timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_duration int;
begin
  select duration_minutes into v_duration
  from public.services
  where id = p_service_id and is_active;
  if v_duration is null then
    return;
  end if;

  return query select * from public._open_slots(p_barber_id, v_duration, p_date, null);
end;
$$;

revoke all on function public.get_available_slots(uuid, uuid, date) from public, anon, authenticated;
grant execute on function public.get_available_slots(uuid, uuid, date) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Public: which days can this barber not be booked, from today to the end of
-- the booking window? Whole-shop closures and the barber's own days off are
-- merged and carry no reason, so the date picker can grey them out.
-- ---------------------------------------------------------------------------
create function public.get_closed_dates(p_barber_id uuid)
returns setof date
language sql
stable
security definer
set search_path = ''
as $$
  with s as (
    select
      (now() at time zone timezone)::date as today,
      booking_window_days as win
    from public.shop_settings
    limit 1
  )
  select distinct g::date
  from public.shop_closures c, s,
       generate_series(
         greatest(c.starts_on, s.today)::timestamp,
         least(c.ends_on, s.today + s.win)::timestamp,
         interval '1 day'
       ) as g
  where c.barber_id is null or c.barber_id = p_barber_id
  order by 1;
$$;

revoke all on function public.get_closed_dates(uuid) from public, anon, authenticated;
grant execute on function public.get_closed_dates(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Public: upcoming whole-shop closures with their reason, for the Visit page.
-- Barber days off are never listed here.
-- ---------------------------------------------------------------------------
create function public.get_upcoming_closures()
returns table (starts_on date, ends_on date, reason text)
language sql
stable
security definer
set search_path = ''
as $$
  select c.starts_on, c.ends_on, c.reason
  from public.shop_closures c
  where c.barber_id is null
    and c.ends_on >= (
      now() at time zone coalesce((select timezone from public.shop_settings limit 1), 'UTC')
    )::date
  order by c.starts_on, c.created_at
  limit 10;
$$;

revoke all on function public.get_upcoming_closures() from public, anon, authenticated;
grant execute on function public.get_upcoming_closures() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin: list current and upcoming closures with how many confirmed future
-- bookings fall inside each one.
-- ---------------------------------------------------------------------------
create function public.admin_list_closures()
returns table (
  id uuid,
  starts_on date,
  ends_on date,
  barber_id uuid,
  barber_name text,
  reason text,
  affected_count int
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tz text;
  v_today date;
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  select coalesce(timezone, 'UTC') into v_tz from public.shop_settings limit 1;
  v_tz := coalesce(v_tz, 'UTC');
  v_today := (now() at time zone v_tz)::date;

  return query
  select
    c.id,
    c.starts_on,
    c.ends_on,
    c.barber_id,
    b.name,
    c.reason,
    (
      select count(*)::int
      from public.appointments a
      where a.status = 'confirmed'
        and a.starts_at > now()
        and (a.starts_at at time zone v_tz)::date between c.starts_on and c.ends_on
        and (c.barber_id is null or a.barber_id = c.barber_id)
    )
  from public.shop_closures c
  left join public.barbers b on b.id = c.barber_id
  where c.ends_on >= v_today
  order by c.starts_on, c.created_at;
end;
$$;

revoke all on function public.admin_list_closures() from public, anon, authenticated;
grant execute on function public.admin_list_closures() to authenticated;

-- ---------------------------------------------------------------------------
-- Admin: add days off. Returns how many confirmed future bookings fall inside
-- the new range, so the screen can tell the admin to deal with them.
-- ---------------------------------------------------------------------------
create function public.admin_add_closure(
  p_starts_on date,
  p_ends_on date,
  p_barber_id uuid,
  p_reason text default ''
)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tz text;
  v_today date;
  v_affected int;
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  select coalesce(timezone, 'UTC') into v_tz from public.shop_settings limit 1;
  v_tz := coalesce(v_tz, 'UTC');
  v_today := (now() at time zone v_tz)::date;

  if p_starts_on is null or p_ends_on is null
     or p_ends_on < p_starts_on
     or p_ends_on - p_starts_on > 365
     or p_ends_on < v_today then
    raise exception 'invalid_range';
  end if;

  if p_barber_id is not null
     and not exists (select 1 from public.barbers where id = p_barber_id) then
    raise exception 'not_found';
  end if;

  insert into public.shop_closures (starts_on, ends_on, barber_id, reason)
  values (p_starts_on, p_ends_on, p_barber_id, left(btrim(coalesce(p_reason, '')), 100));

  select count(*)::int into v_affected
  from public.appointments a
  where a.status = 'confirmed'
    and a.starts_at > now()
    and (a.starts_at at time zone v_tz)::date between p_starts_on and p_ends_on
    and (p_barber_id is null or a.barber_id = p_barber_id);

  return v_affected;
end;
$$;

revoke all on function public.admin_add_closure(date, date, uuid, text) from public, anon, authenticated;
grant execute on function public.admin_add_closure(date, date, uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Admin: remove days off.
-- ---------------------------------------------------------------------------
create function public.admin_delete_closure(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  delete from public.shop_closures where id = p_id;
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

revoke all on function public.admin_delete_closure(uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_closure(uuid) to authenticated;