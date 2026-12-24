-- Hobby Barbershop, migration 6: admin appointment tools.
--
-- Admins could already read and update every appointment through the table
-- policies. These two functions exist because the admin screen needs more:
--   * customer name, phone and email next to each booking (the email lives in
--     auth.users, which the browser can never read directly), and
--   * status changes that follow rules, so "completed" cannot be set on a
--     booking that has not started and cancelled bookings cannot come back.
-- Both check is_admin() themselves, because SECURITY DEFINER skips RLS.

create function public.admin_list_appointments(p_from timestamptz, p_to timestamptz)
returns table (
  id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  status public.appointment_status,
  price_cents int,
  notes text,
  customer_name text,
  customer_phone text,
  customer_email text,
  service_name text,
  barber_id uuid,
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
  if p_to <= p_from or p_to - p_from > interval '100 days' then
    raise exception 'invalid_range' using errcode = '22023';
  end if;

  return query
  select
    a.id, a.starts_at, a.ends_at, a.status, a.price_cents, a.notes,
    coalesce(p.full_name, ''),
    coalesce(p.phone, ''),
    coalesce(u.email, ''),
    s.name,
    b.id,
    b.name
  from public.appointments a
  join public.services s on s.id = a.service_id
  join public.barbers b on b.id = a.barber_id
  left join public.profiles p on p.id = a.customer_id
  left join auth.users u on u.id = a.customer_id
  where a.starts_at >= p_from and a.starts_at < p_to
  order by a.starts_at, b.name
  limit 500;
end;
$$;

create function public.admin_set_appointment_status(
  p_appointment_id uuid,
  p_status public.appointment_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current public.appointment_status;
  v_starts timestamptz;
begin
  if not (select public.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  select status, starts_at into v_current, v_starts
  from public.appointments
  where id = p_appointment_id
  for update;

  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if v_current = p_status then
    return;
  end if;

  -- A cancelled slot may have been booked by someone else since, so cancelled
  -- bookings stay cancelled. A new booking is made instead.
  if v_current = 'cancelled' then
    raise exception 'invalid_transition' using errcode = 'P0001';
  end if;
  -- A visit that already happened is corrected, never cancelled.
  if v_current in ('completed', 'no_show') and p_status = 'cancelled' then
    raise exception 'invalid_transition' using errcode = 'P0001';
  end if;
  -- You cannot complete or miss a booking that has not started.
  if p_status in ('completed', 'no_show') and v_starts > now() then
    raise exception 'too_early' using errcode = 'P0001';
  end if;

  begin
    update public.appointments
    set status = p_status,
        cancelled_at = case when p_status = 'cancelled' then now() else null end
    where id = p_appointment_id;
  exception when exclusion_violation then
    -- Reopening a booking whose time was taken in the meantime.
    raise exception 'slot_unavailable' using errcode = 'P0001';
  end;
end;
$$;

-- New functions are executable by everyone by default. Lock them down first.
revoke all on function public.admin_list_appointments(timestamptz, timestamptz)
  from public, anon, authenticated;
revoke all on function public.admin_set_appointment_status(uuid, public.appointment_status)
  from public, anon, authenticated;
grant execute on function public.admin_list_appointments(timestamptz, timestamptz) to authenticated;
grant execute on function public.admin_set_appointment_status(uuid, public.appointment_status) to authenticated;