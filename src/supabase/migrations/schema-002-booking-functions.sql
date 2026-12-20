-- Hobby Barbershop, migration 2 of 3: availability and booking functions.
--
-- Customers never write to `appointments` directly. They call these functions,
-- which validate everything on the server (price, duration, opening hours,
-- lead time, booking limit) so the browser cannot bypass the rules.
--
-- Errors the frontend can match on (error.message):
--   not_authenticated, service_unavailable, slot_unavailable,
--   booking_limit_reached, customer_overlap, cannot_cancel

-- ---------------------------------------------------------------------------
-- get_available_slots: start times a barber can take for a service on a date
-- ---------------------------------------------------------------------------
create function public.get_available_slots(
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
  v_settings public.shop_settings;
  v_hours public.business_hours;
  v_duration int;
begin
  select * into v_settings from public.shop_settings limit 1;
  if not found then
    return;
  end if;

  -- Too far ahead.
  if p_date > (now() at time zone v_settings.timezone)::date + v_settings.booking_window_days then
    return;
  end if;

  select duration_minutes into v_duration
  from public.services
  where id = p_service_id and is_active;
  if v_duration is null then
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

  return query
  select s.slot
  from generate_series(
         (p_date + v_hours.opens_at) at time zone v_settings.timezone,
         ((p_date + v_hours.closes_at) at time zone v_settings.timezone)
           - make_interval(mins => v_duration),
         make_interval(mins => v_settings.slot_interval_minutes)
       ) as s(slot)
  where s.slot >= now() + make_interval(mins => v_settings.booking_lead_minutes)
    and not exists (
      select 1
      from public.appointments a
      where a.barber_id = p_barber_id
        and a.status = 'confirmed'
        and tstzrange(a.starts_at, a.ends_at, '[)')
            && tstzrange(s.slot, s.slot + make_interval(mins => v_duration), '[)')
    )
  order by s.slot;
end;
$$;

-- ---------------------------------------------------------------------------
-- book_appointment: create an appointment for the signed-in customer
-- ---------------------------------------------------------------------------
create function public.book_appointment(
  p_barber_id uuid,
  p_service_id uuid,
  p_starts_at timestamptz,
  p_notes text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_max_upcoming constant int := 3;
  v_user uuid := auth.uid();
  v_timezone text;
  v_service public.services;
  v_upcoming int;
  v_id uuid;
  v_constraint text;
begin
  if v_user is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select * into v_service
  from public.services
  where id = p_service_id and is_active;
  if not found then
    raise exception 'service_unavailable';
  end if;

  select timezone into v_timezone from public.shop_settings limit 1;

  select count(*) into v_upcoming
  from public.appointments
  where customer_id = v_user and status = 'confirmed' and starts_at > now();
  if v_upcoming >= c_max_upcoming then
    raise exception 'booking_limit_reached';
  end if;

  -- The requested time must be one of the slots the shop actually offers.
  if p_starts_at is null or not exists (
    select 1
    from public.get_available_slots(
           p_barber_id, p_service_id, (p_starts_at at time zone v_timezone)::date
         ) as s(slot)
    where s.slot = p_starts_at
  ) then
    raise exception 'slot_unavailable';
  end if;

  insert into public.appointments
    (customer_id, barber_id, service_id, starts_at, ends_at, price_cents, notes)
  values
    (v_user, p_barber_id, p_service_id, p_starts_at,
     p_starts_at + make_interval(mins => v_service.duration_minutes),
     v_service.price_cents, left(coalesce(p_notes, ''), 500))
  returning id into v_id;

  return v_id;
exception
  when exclusion_violation then
    get stacked diagnostics v_constraint = constraint_name;
    -- The customer already has an appointment at this time.
    if v_constraint = 'appointments_no_customer_overlap' then
      raise exception 'customer_overlap';
    end if;
    -- Someone else took the slot between the check above and the insert.
    raise exception 'slot_unavailable';
end;
$$;

-- ---------------------------------------------------------------------------
-- cancel_appointment: customers cancel their own future appointments
-- ---------------------------------------------------------------------------
create function public.cancel_appointment(p_appointment_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_cutoff int;
begin
  if v_user is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select cancel_cutoff_minutes into v_cutoff from public.shop_settings limit 1;

  update public.appointments
  set status = 'cancelled', cancelled_at = now()
  where id = p_appointment_id
    and customer_id = v_user
    and status = 'confirmed'
    and starts_at > now() + make_interval(mins => coalesce(v_cutoff, 0));

  if not found then
    raise exception 'cannot_cancel';
  end if;
end;
$$;