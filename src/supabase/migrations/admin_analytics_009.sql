-- Hobby Barbershop, migration 9: numbers for the admin analytics page.
--
-- admin_analytics(from, to) takes two calendar dates in the SHOP time zone
-- (both included) and returns one JSON object:
--   current / previous   totals for the range and for the same number of days
--                        right before it: revenue, bookings, completed,
--                        lost, total, new_customers
--   by_service           non-cancelled bookings per service, most first
--   by_weekday           non-cancelled bookings per weekday, 0 = Sunday ... 6
--
-- Definitions the screen repeats to the admin:
--   revenue    = price of bookings marked Completed (price at booking time)
--   bookings   = every booking in the range except Cancelled
--   lost       = Cancelled plus Missed (no_show)
--   total      = every booking in the range, any status
--
-- Run after migration 8.

create function public._analytics_period(p_from date, p_to date, p_tz text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'revenue',       coalesce(sum(a.price_cents) filter (where a.status = 'completed'), 0),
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

create function public.admin_analytics(p_from date, p_to date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tz text;
  v_days int;
  v_prev_from date;
  v_prev_to date;
  v_services jsonb;
  v_weekdays jsonb;
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 365 then
    raise exception 'invalid_range';
  end if;

  select coalesce(timezone, 'UTC') into v_tz from public.shop_settings limit 1;
  v_tz := coalesce(v_tz, 'UTC');

  v_days := p_to - p_from + 1;
  v_prev_to := p_from - 1;
  v_prev_from := p_from - v_days;

  select coalesce(
           jsonb_agg(jsonb_build_object('name', t.name, 'count', t.n) order by t.n desc, t.name),
           '[]'::jsonb)
  into v_services
  from (
    select s.name, count(*) as n
    from public.appointments a
    join public.services s on s.id = a.service_id
    where a.status <> 'cancelled'
      and a.starts_at >= (p_from::timestamp at time zone v_tz)
      and a.starts_at <  ((p_to + 1)::timestamp at time zone v_tz)
    group by s.id, s.name
  ) t;

  select jsonb_agg(jsonb_build_object('weekday', d.w, 'count', coalesce(c.n, 0)) order by d.w)
  into v_weekdays
  from generate_series(0, 6) as d(w)
  left join (
    select extract(dow from (a.starts_at at time zone v_tz))::int as w, count(*) as n
    from public.appointments a
    where a.status <> 'cancelled'
      and a.starts_at >= (p_from::timestamp at time zone v_tz)
      and a.starts_at <  ((p_to + 1)::timestamp at time zone v_tz)
    group by 1
  ) c on c.w = d.w;

  return jsonb_build_object(
    'days', v_days,
    'current', public._analytics_period(p_from, p_to, v_tz),
    'previous', public._analytics_period(v_prev_from, v_prev_to, v_tz),
    'by_service', v_services,
    'by_weekday', v_weekdays
  );
end;
$$;

revoke all on function public.admin_analytics(date, date) from public, anon, authenticated;
grant execute on function public.admin_analytics(date, date) to authenticated;