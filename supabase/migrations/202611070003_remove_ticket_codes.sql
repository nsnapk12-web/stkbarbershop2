-- Keep existing reservations, replacing the old public ticket ID with an internal key.
update public.bookings
set id = gen_random_uuid()::text
where id ~ '^STK-[0-9A-Fa-f]{8}$';
