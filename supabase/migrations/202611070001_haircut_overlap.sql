-- Allow grooming-only appointments to overlap, including with a haircut.
begin;
lock table public.bookings in access exclusive mode;
do $$
declare old_constraint text;
begin
  if exists (select 1 from pg_constraint where conrelid = 'public.bookings'::regclass and conname = 'stk_haircut_overlap') then return; end if;
  select conname into strict old_constraint from pg_constraint
    where conrelid = 'public.bookings'::regclass and contype = 'x';
  execute format('alter table public.bookings drop constraint %I', old_constraint);
  alter table public.bookings add constraint stk_haircut_overlap exclude using gist (
    tsrange(date + start * interval '1 minute', date + "end" * interval '1 minute', '[)') with &&
  ) where (services ?| array['skinfade','clasic','zero','copii','streetlegend','theboss']);
end $$;
commit;
