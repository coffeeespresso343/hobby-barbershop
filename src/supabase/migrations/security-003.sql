-- Hobby Barbershop, migration 3 of 3: privileges, Row Level Security, storage.
--
-- Two layers protect the data. Grants decide which columns and operations a
-- role may attempt at all. Row Level Security then decides which rows.
-- Everything starts closed and is opened one table at a time.

-- ---------------------------------------------------------------------------
-- Start from zero access
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

alter table public.profiles enable row level security;
alter table public.shop_settings enable row level security;
alter table public.business_hours enable row level security;
alter table public.services enable row level security;
alter table public.barbers enable row level security;
alter table public.gallery_items enable row level security;
alter table public.appointments enable row level security;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
grant select on public.shop_settings, public.business_hours, public.services,
  public.barbers, public.gallery_items to anon, authenticated;

grant select on public.profiles, public.appointments to authenticated;

-- Customers may edit only their own name and phone. `role` is not grantable.
grant update (full_name, phone) on public.profiles to authenticated;

-- Writes below are further restricted to admins by the policies.
grant insert, update, delete on public.services, public.barbers,
  public.gallery_items, public.appointments to authenticated;
grant update on public.shop_settings, public.business_hours to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.get_available_slots(uuid, uuid, date) to anon, authenticated;
grant execute on function public.book_appointment(uuid, uuid, timestamptz, text) to authenticated;
grant execute on function public.cancel_appointment(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Policies
-- (select auth.uid()) and (select is_admin()) are wrapped in a subselect so
-- Postgres evaluates them once per query instead of once per row.
-- ---------------------------------------------------------------------------

-- profiles
create policy "profiles: read own, admins read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- shop_settings and business_hours: public read, admin update
create policy "shop_settings: public read"
  on public.shop_settings for select to anon, authenticated
  using (true);

create policy "shop_settings: admin update"
  on public.shop_settings for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "business_hours: public read"
  on public.business_hours for select to anon, authenticated
  using (true);

create policy "business_hours: admin update"
  on public.business_hours for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- services
create policy "services: public read active"
  on public.services for select to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "services: admin write"
  on public.services for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- barbers
create policy "barbers: public read active"
  on public.barbers for select to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "barbers: admin write"
  on public.barbers for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- gallery_items
create policy "gallery_items: public read published"
  on public.gallery_items for select to anon, authenticated
  using (is_published or (select public.is_admin()));

create policy "gallery_items: admin write"
  on public.gallery_items for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- appointments: customers read their own and book through book_appointment()
create policy "appointments: read own, admins read all"
  on public.appointments for select to authenticated
  using (customer_id = (select auth.uid()) or (select public.is_admin()));

create policy "appointments: admin write"
  on public.appointments for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Storage: one public bucket, `media`, writable by admins only
-- Folders by convention: gallery/, barbers/, site/
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "media: admin list"
  on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

create policy "media: admin upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy "media: admin update"
  on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy "media: admin delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));