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
  can_cancel boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.id, a.starts_at, a.ends_at, a.status, a.price_cents, a.notes,
    s.name,
    b.name,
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

-- New functions are executable by everyone by default. Lock it down first.
revoke all on function public.get_my_appointments() from public, anon, authenticated;
grant execute on function public.get_my_appointments() to authenticated;