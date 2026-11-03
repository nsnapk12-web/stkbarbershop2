# STK Barbershop pe Netlify

1. În proiectul Supabase, rulează în SQL Editor migrarea din
   `supabase/migrations/202611030001_bookings.sql`.
2. În Netlify, importă repository-ul GitHub și selectează ramura `sites-stk`.
   Configurația de build este în `netlify.toml`.
3. Adaugă variabilele de runtime pentru funcțiile Netlify:
   - `SUPABASE_URL` — URL-ul proiectului Supabase.
   - `SUPABASE_SECRET_KEY` — cheia Supabase de tip secret (prefix `sb_secret_`).
   - `ADMIN_PASSWORD` — parola administratorului.
   - `ADMIN_SESSION_SECRET` — un secret aleatoriu independent. Poți genera
     unul cu `openssl rand -hex 32`.
4. Publică site-ul. Panoul de administrare este la `/admin`.

Cheile se setează în Netlify, fără prefixul `NEXT_PUBLIC_`. Nu le salva în Git.
Dacă există programări în vechea bază D1, exportă-le și importă-le în Supabase
înainte de a redirecționa clienții către site-ul nou. Păstrează codurile de
rezervare, iar coloana `services` trebuie importată ca listă JSON.
