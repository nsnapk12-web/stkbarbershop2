begin;

-- PostgreSQL validates existing rows before installing this constraint.
-- If existing appointments overlap, the migration rolls back without changing them.
alter table public.bookings
  add constraint stk_booking_overlap exclude using gist (
    tsrange(date + start * interval '1 minute', date + "end" * interval '1 minute', '[)') with &&
  );

alter table public.bookings drop constraint if exists stk_haircut_overlap;
drop trigger if exists stk_grooming_overlap on public.bookings;
drop function if exists public.stk_check_grooming_overlap();

commit;
