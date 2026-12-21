create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100),
    left(btrim(coalesce(new.raw_user_meta_data ->> 'phone', '')), 30)
  );
  return new;
end;
$$;