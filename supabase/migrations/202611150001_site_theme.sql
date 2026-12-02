create table if not exists public.site_settings (
  id text primary key check (id = 'main'),
  christmas boolean not null default false
);
alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select, update on public.site_settings to service_role;
insert into public.site_settings (id, christmas) values ('main', false)
on conflict (id) do nothing;
