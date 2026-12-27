-- Hobby Barbershop, migration 8: rescheduling a booking.
--
-- A customer can move their own confirmed booking to another time with the
-- same barber. The service, the length and the price stay as booked. The
-- same cutoff as cancelling applies (shop_settings.cancel_cutoff_minutes).
-- To change barber or service, cancel and book again.
--
-- Errors the frontend can match on (error.message):
--   not_authenticated, cannot_reschedule, same_time, slot_unavailable,
--   customer_overlap
--
-- Run after migration 7.

-- ---------------------------------------------------------------------------
-- get_my_appointments gains barber_id and can_reschedule. The return type
-- changes, so the function is dropped and created again.
-- ---------------------------------------------------------------------------
drop function public.get_my_appointments();

create function public.get_my_appointments()
returns table (
  id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  status public.appointment_status,
  price_cents int,
  notes text,
  service_name text,
  barber_name text,
  can_cancel boolean,
  barber_id uuid,
  can_reschedule boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.id,
    a.starts_at,
    a.ends_at,
    a.status,
    a.price_cents,
    a.notes,
    s.name,
    b.name,
    a.status = 'confirmed'
      and a.starts_at > now() + make_interval(
        mins => coalesce((select cancel_cutoff_minutes from public.shop_settings limit 1), 0)
      ),
    a.barber_id,
    a.status = 'confirmed'
      and a.starts_at > now() + make_interval(
        mins => coalesce((select cancel_cutoff_minutes from public.shop_settings limit 1), 0)
      )
  from public.appointments a
  join public.services s on s.id = a.service_id
  join public.barbers b on b.id = a.barber_id
  where a.customer_id = (select auth.uid())
  order by a.starts_at desc
  limit 200;
$$;

revoke all on function public.get_my_appointments() from public, anon, authenticated;
grant execute on function public.get_my_appointments() to authenticated;

-- ---------------------------------------------------------------------------
-- get_reschedule_slots: free start times on a date for moving ONE booking.
-- Same barber and the booking's own length. The booking does not block itself.
-- Returns nothing when the booking is not the caller's, not confirmed, or
-- already inside the cutoff.
-- ---------------------------------------------------------------------------
create function public.get_reschedule_slots(p_appointment_id uuid, p_date date)
returns setof timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_cutoff int;
  v_appt public.appointments;
begin
  if v_user is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select coalesce(cancel_cutoff_minutes, 0) into v_cutoff from public.shop_settings limit 1;

  select * into v_appt
  from public.appointments
  where id = p_appointment_id
    and customer_id = v_user
    and status = 'confirmed'
    and starts_at > now() + make_interval(mins => coalesce(v_cutoff, 0));
  if not found then
    return;
  end if;

  return query
  select * from public._open_slots(
    v_appt.barber_id,
    (extract(epoch from (v_appt.ends_at - v_appt.starts_at)) / 60)::int,
    p_date,
    v_appt.id
  );
end;
$$;

revoke all on function public.get_reschedule_slots(uuid, date) from public, anon, authenticated;
grant execute on function public.get_reschedule_slots(uuid, date) to authenticated;

-- ---------------------------------------------------------------------------
-- reschedule_appointment
-- ---------------------------------------------------------------------------
create function public.reschedule_appointment(
  p_appointment_id uuid,
  p_new_starts_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_cutoff int;
  v_timezone text;
  v_appt public.appointments;
  v_duration int;
  v_constraint text;
begin
  if v_user is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select cancel_cutoff_minutes, timezone into v_cutoff, v_timezone
  from public.shop_settings limit 1;

  -- Lock the row so two simultaneous moves cannot both pass the checks.
  select * into v_appt
  from public.appointments
  where id = p_appointment_id
    and customer_id = v_user
    and status = 'confirmed'
    and starts_at > now() + make_interval(mins => coalesce(v_cutoff, 0))
  for update;
  if not found then
    raise exception 'cannot_reschedule';
  end if;

  if p_new_starts_at is null then
    raise exception 'slot_unavailable';
  end if;
  if p_new_starts_at = v_appt.starts_at then
    raise exception 'same_time';
  end if;

  v_duration := (extract(epoch from (v_appt.ends_at - v_appt.starts_at)) / 60)::int;

  -- The new time must be one the shop actually offers (hours, days off, lead
  -- time, booking window), with this booking out of the way.
  if not exists (
    select 1
    from public._open_slots(
           v_appt.barber_id, v_duration,
           (p_new_starts_at at time zone v_timezone)::date, v_appt.id
         ) as s(slot)
    where s.slot = p_new_starts_at
  ) then
    raise exception 'slot_unavailable';
  end if;

  update public.appointments
  set starts_at = p_new_starts_at,
      ends_at = p_new_starts_at + make_interval(mins => v_duration)
  where id = v_appt.id;
exception
  when exclusion_violation then
    get stacked diagnostics v_constraint = constraint_name;
    if v_constraint = 'appointments_no_customer_overlap' then
      raise exception 'customer_overlap';
    end if;
    raise exception 'slot_unavailable';
end;
$$;

revoke all on function public.reschedule_appointment(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.reschedule_appointment(uuid, timestamptz) to authenticated;