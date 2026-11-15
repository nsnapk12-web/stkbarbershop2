export function themeRequest(options: RequestInit = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase unavailable");
  return fetch(new URL("/rest/v1/site_settings?id=eq.main&select=christmas", url), {
    ...options, cache: "no-store", headers: {apikey:key,"Content-Type":"application/json",...options.headers}
  });
}
