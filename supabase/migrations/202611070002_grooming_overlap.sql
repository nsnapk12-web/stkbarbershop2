-- Guard new grooming reservations without changing any existing booking.
begin;
create or replace function public.stk_check_grooming_overlap()
returns trigger language plpgsql set search_path = pg_catalog, public as $$
declare
  cuts constant text[] := array['skinfade','clasic','zero','copii','streetlegend','theboss'];
begin
  if new.services ?| cuts then return new; end if;
  if tg_op = 'UPDATE' then
    if (old.date,old.start,old."end",old.services) is not distinct from
       (new.date,new.start,new."end",new.services) then return new; end if;
  end if;
  perform pg_advisory_xact_lock(95173, new.date - date '2000-01-01');
  if exists (select from public.bookings b
             where b.date = new.date and b.id <> new.id and not (b.services ?| cuts)
               and b.start < new."end" and b."end" > new.start) then
    raise exception using errcode = '23P01', message = 'Grooming interval already reserved';
  end if;
  return new;
end $$;
drop trigger if exists stk_grooming_overlap on public.bookings;
create trigger stk_grooming_overlap before insert or update on public.bookings
for each row execute function public.stk_check_grooming_overlap();
grant delete on public.bookings to service_role;
commit;
