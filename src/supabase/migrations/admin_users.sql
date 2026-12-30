-- Hobby Barbershop, migration 11: the admin Users screen.
--
-- Read-only. The browser can never read auth.users (emails, sign-in times), so
-- the admin sees users through these two admin-only functions:
--
--   admin_list_users(search, role, limit, offset)
--       one row per account with contact details, when they joined and last
--       signed in, and a summary of their bookings. total_count is the number
--       of accounts that match, for paging.
--   admin_user_appointments(user_id)
--       that person's most recent bookings, for the details panel.
--
-- Booking summary definitions:
--   bookings   every booking except Cancelled
--   upcoming   Confirmed and still in the future
--   completed  marked Completed
--   lost       Cancelled plus Missed (no_show)
--   spent      price (at booking time) of Completed bookings
--
-- Errors: not_authorized (42501) for anyone who is not an admin.
--
-- Run after migration 10.

create function public.admin_list_users(
  p_search text default '',
  p_role public.app_role default null,
  p_limit int default 25,
  p_offset int default 0
)
returns table (
  id uuid,
  full_name text,
  phone text,
  email text,
  role public.app_role,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  bookings int,
  upcoming int,
  completed int,
  lost int,
  last_visit timestamptz,
  spent_cents bigint,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_q text := left(btrim(coalesce(p_search, '')), 100);
  v_pattern text;
  v_limit int := least(greatest(coalesce(p_limit, 25), 1), 100);
  v_offset int := greatest(coalesce(p_offset, 0), 0);
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  -- Typed % and _ are searched for literally, never as wildcards.
  v_pattern := '%' || replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_') || '%';

  return query
  with page as (
    select
      p.id as uid,
      p.full_name as uname,
      p.phone as uphone,
      coalesce(u.email, '')::text as uemail,
      p.role as urole,
      p.created_at as ujoined,
      u.last_sign_in_at as useen,
      count(*) over () as utotal
    from public.profiles p
    left join auth.users u on u.id = p.id
    where (p_role is null or p.role = p_role)
      and (
        v_q = ''
        or p.full_name ilike v_pattern escape '\'
        or p.phone ilike v_pattern escape '\'
        or coalesce(u.email, '') ilike v_pattern escape '\'
      )
    order by p.created_at desc, p.id
    limit v_limit offset v_offset
  )
  select
    pg.uid,
    pg.uname,
    pg.uphone,
    pg.uemail,
    pg.urole,
    pg.ujoined,
    pg.useen,
    coalesce(st.n_bookings, 0)::int,
    coalesce(st.n_upcoming, 0)::int,
    coalesce(st.n_completed, 0)::int,
    coalesce(st.n_lost, 0)::int,
    st.last_visit,
    coalesce(st.spent, 0)::bigint,
    pg.utotal
  from page pg
  left join lateral (
    select
      count(*) filter (where a.status <> 'cancelled') as n_bookings,
      count(*) filter (where a.status = 'confirmed' and a.starts_at > now()) as n_upcoming,
      count(*) filter (where a.status = 'completed') as n_completed,
      count(*) filter (where a.status in ('cancelled', 'no_show')) as n_lost,
      max(a.starts_at) filter (where a.status = 'completed') as last_visit,
      sum(a.price_cents) filter (where a.status = 'completed') as spent
    from public.appointments a
    where a.customer_id = pg.uid
  ) st on true
  order by pg.ujoined desc, pg.uid;
end;
$$;

revoke all on function public.admin_list_users(text, public.app_role, int, int) from public, anon, authenticated;
grant execute on function public.admin_list_users(text, public.app_role, int, int) to authenticated;

create function public.admin_user_appointments(p_user_id uuid)
returns table (
  id uuid,
  starts_at timestamptz,
  status public.appointment_status,
  price_cents int,
  service_name text,
  barber_name text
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

  return query
  select a.id, a.starts_at, a.status, a.price_cents, s.name, b.name
  from public.appointments a
  join public.services s on s.id = a.service_id
  join public.barbers b on b.id = a.barber_id
  where a.customer_id = p_user_id
  order by a.starts_at desc
  limit 30;
end;
$$;

revoke all on function public.admin_user_appointments(uuid) from public, anon, authenticated;
grant execute on function public.admin_user_appointments(uuid) to authenticated;