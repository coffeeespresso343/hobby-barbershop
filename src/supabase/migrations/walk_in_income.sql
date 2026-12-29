-- Hobby Barbershop, migration 10: walk-in income.
--
-- Customers who come in without booking are not in `appointments`, so their
-- money would be missing from the analytics. The admin records it by hand:
-- a day, an amount, optionally who did the work, and a short note.
--
-- Revenue on the analytics page becomes:
--   completed bookings (price at booking time)  +  walk-in income
-- and the response also reports the walk-in part on its own, so the screen can
-- show how much of the revenue was not booked online.
--
-- The table is closed to the API completely. Everything goes through the
-- admin-only functions below.
--
-- Run after migration 9.

create table public.walk_in_income (
  id uuid primary key default gen_random_uuid(),
  -- A calendar day in the shop time zone.
  earned_on date not null,
  -- Minor units of shop_settings.currency, like appointments.price_cents.
  amount_cents int not null check (amount_cents > 0 and amount_cents <= 1000000000),
  -- Who did the work. Optional. If the barber is deleted the income stays.
  barber_id uuid references public.barbers (id) on delete set null,
  note text not null default '' check (char_length(note) <= 100),
  created_at timestamptz not null default now()
);

create index walk_in_income_day_idx on public.walk_in_income (earned_on);

-- Supabase gives every new table to anon and authenticated by default.
alter table public.walk_in_income enable row level security;
revoke all on public.walk_in_income from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Analytics: revenue now includes walk-in income. Same signature as before.
-- New keys: walk_in_revenue (money) and walk_ins (how many entries).
-- ---------------------------------------------------------------------------
create or replace function public._analytics_period(p_from date, p_to date, p_tz text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'revenue',
      coalesce(sum(a.price_cents) filter (where a.status = 'completed'), 0)
      + (select coalesce(sum(w.amount_cents), 0)
           from public.walk_in_income w
          where w.earned_on between p_from and p_to),
    'walk_in_revenue',
      (select coalesce(sum(w.amount_cents), 0)
         from public.walk_in_income w
        where w.earned_on between p_from and p_to),
    'walk_ins',
      (select count(*)
         from public.walk_in_income w
        where w.earned_on between p_from and p_to),
    'bookings',      count(*) filter (where a.status <> 'cancelled'),
    'completed',     count(*) filter (where a.status = 'completed'),
    'lost',          count(*) filter (where a.status in ('cancelled', 'no_show')),
    'total',         count(*),
    'new_customers', (
      select count(*)
      from public.profiles p
      where p.role = 'customer'
        and p.created_at >= (p_from::timestamp at time zone p_tz)
        and p.created_at <  ((p_to + 1)::timestamp at time zone p_tz)
    )
  )
  from public.appointments a
  where a.starts_at >= (p_from::timestamp at time zone p_tz)
    and a.starts_at <  ((p_to + 1)::timestamp at time zone p_tz);
$$;

revoke all on function public._analytics_period(date, date, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin: record walk-in income. Returns the new id.
-- Errors: not_authorized, invalid_date, invalid_amount, not_found (barber).
-- The day cannot be in the future (shop time) or more than a year back.
-- ---------------------------------------------------------------------------
create function public.admin_add_walk_in(
  p_earned_on date,
  p_amount int,
  p_barber_id uuid,
  p_note text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tz text;
  v_today date;
  v_id uuid;
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  select coalesce(timezone, 'UTC') into v_tz from public.shop_settings limit 1;
  v_tz := coalesce(v_tz, 'UTC');
  v_today := (now() at time zone v_tz)::date;

  if p_earned_on is null or p_earned_on > v_today or p_earned_on < v_today - 365 then
    raise exception 'invalid_date';
  end if;

  if p_amount is null or p_amount < 1 or p_amount > 1000000000 then
    raise exception 'invalid_amount';
  end if;

  if p_barber_id is not null
     and not exists (select 1 from public.barbers where id = p_barber_id) then
    raise exception 'not_found';
  end if;

  insert into public.walk_in_income (earned_on, amount_cents, barber_id, note)
  values (p_earned_on, p_amount, p_barber_id, left(btrim(coalesce(p_note, '')), 100))
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.admin_add_walk_in(date, int, uuid, text) from public, anon, authenticated;
grant execute on function public.admin_add_walk_in(date, int, uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Admin: walk-in entries for a range of days (both included), newest first.
-- ---------------------------------------------------------------------------
create function public.admin_list_walk_ins(p_from date, p_to date)
returns table (
  id uuid,
  earned_on date,
  amount_cents int,
  barber_name text,
  note text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 365 then
    raise exception 'invalid_range';
  end if;

  return query
  select w.id, w.earned_on, w.amount_cents, b.name, w.note
  from public.walk_in_income w
  left join public.barbers b on b.id = w.barber_id
  where w.earned_on between p_from and p_to
  order by w.earned_on desc, w.created_at desc
  limit 500;
end;
$$;

revoke all on function public.admin_list_walk_ins(date, date) from public, anon, authenticated;
grant execute on function public.admin_list_walk_ins(date, date) to authenticated;

-- ---------------------------------------------------------------------------
-- Admin: delete a mistaken entry.
-- ---------------------------------------------------------------------------
create function public.admin_delete_walk_in(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  delete from public.walk_in_income where id = p_id;
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

revoke all on function public.admin_delete_walk_in(uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_walk_in(uuid) to authenticated;