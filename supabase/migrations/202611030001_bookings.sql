create table public.bookings (
  id text primary key,
  date date not null,
  start integer not null,
  "end" integer not null,
  name text not null,
  phone text not null,
  services jsonb not null,
  check (start >= 0 and "end" <= 1440 and start < "end"),
  exclude using gist (tsrange(date + start * interval '1 minute', date + "end" * interval '1 minute', '[)') with &&)
);
alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;
grant select, insert, update, delete on public.bookings to service_role;
