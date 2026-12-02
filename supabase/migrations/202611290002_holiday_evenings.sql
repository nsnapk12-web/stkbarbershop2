begin;
alter table public.bookings add constraint stk_booking_minutes check (
  start >= 0 and start < 1440 and start < "end" and
  ("end" <= 1440 or ("end" <= 1500 and date in (date '2026-12-23', date '2026-12-27', date '2026-12-28', date '2026-12-29')))
);
alter table public.bookings drop constraint bookings_check;
commit;
