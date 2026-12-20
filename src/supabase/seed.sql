-- Sample data so the app has something to show. Safe to run more than once.
-- Every value here is an example. Edit it in the table editor or, from
-- Phase 8, in the admin dashboard.
insert into
    public.shop_settings (id, shop_name, city, timezone, currency)
values
    (
        true,
        'Hobby Barbershop',
        'Brooklyn, NY',
        'America/New_York',
        'USD'
    ) on conflict (id) do nothing;

-- Sample hours: Monday to Saturday 09:00 to 18:00, closed Sunday.
insert into
    public.business_hours (weekday, is_closed, opens_at, closes_at)
values
    (0, true, '09:00', '18:00'),
    (1, false, '09:00', '18:00'),
    (2, false, '09:00', '18:00'),
    (3, false, '09:00', '18:00'),
    (4, false, '09:00', '18:00'),
    (5, false, '09:00', '18:00'),
    (6, false, '09:00', '18:00') on conflict (weekday) do nothing;

insert into
    public.services (
        name,
        description,
        price_cents,
        duration_minutes,
        sort_order
    )
select
    v.name,
    v.description,
    v.price_cents,
    v.duration_minutes,
    v.sort_order
from
    (
        values
            (
                'Signature cut',
                'Consultation, a precise cut, hot towel and a clean finish.',
                3500,
                45,
                1
            ),
            (
                'Beard trim',
                'Shaped, lined up and softened with a warm towel.',
                2000,
                20,
                2
            ),
            (
                'Cut & beard',
                'The full tidy-up in a single visit.',
                5000,
                60,
                3
            )
    ) as v (
        name,
        description,
        price_cents,
        duration_minutes,
        sort_order
    )
where
    not exists (
        select
            1
        from
            public.services
    );

insert into
    public.barbers (name, sort_order)
select
    v.name,
    v.sort_order
from
    (
        values
            ('First Barber', 1),
            ('Second Barber', 2)
    ) as v (name, sort_order)
where
    not exists (
        select
            1
        from
            public.barbers
    );