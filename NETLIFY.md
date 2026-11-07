# STK Barbershop pe Netlify

1. În proiectul Supabase, rulează în SQL Editor migrarea din
   `supabase/migrations/202611030001_bookings.sql`.
2. În Netlify, importă repository-ul GitHub și selectează ramura `sites-stk`.
   Configurația de build este în `netlify.toml`.
3. Adaugă variabilele de runtime pentru funcțiile Netlify:
   - `SUPABASE_URL` — URL-ul proiectului Supabase.
   - `SUPABASE_SECRET_KEY` — cheia Supabase de tip secret (prefix `sb_secret_`).
4. Publică site-ul. Panoul de administrare este la `/admin`.

Cheile se setează în Netlify, fără prefixul `NEXT_PUBLIC_`. Nu le salva în Git.
Dacă există programări în vechea bază D1, exportă-le și importă-le în Supabase
înainte de a redirecționa clienții către site-ul nou. Păstrează codurile de
rezervare, iar coloana `services` trebuie importată ca listă JSON.

## Contul administratorului

În Supabase, Authentication → Users → Add user → Create new user.
Introdu emailul și parola și activează Auto Confirm User.
Apoi, în SQL Editor, acordă acces numai contului administratorului:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"stk_admin": true}'::jsonb
where email = 'EMAILUL_ADMINISTRATORULUI'
returning id, email;
```

Înlocuiește EMAILUL_ADMINISTRATORULUI cu adresa contului creat.
La /admin se folosesc emailul și parola acestui cont.
Parola este gestionată de Supabase Auth.
Sesiunea folosește cookie HttpOnly și expiră odată cu tokenul Supabase.
Configurarea SUPABASE_URL și SUPABASE_SECRET_KEY în Netlify este necesară.
