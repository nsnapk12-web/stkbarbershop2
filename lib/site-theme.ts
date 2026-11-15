export async function themeRequest(options: RequestInit = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Theme storage unavailable");
  return fetch(new URL("/rest/v1/site_settings?id=eq.main&select=christmas", url), {
    ...options, cache: "no-store",
    headers: { apikey: key, "Content-Type": "application/json", ...options.headers },
  });
}
export async function readTheme() {
  const response = await themeRequest();
  if (!response.ok) throw new Error("Theme storage unavailable");
  const rows = await response.json() as {christmas: boolean}[];
  if (typeof rows[0]?.christmas !== "boolean") throw new Error("Theme not initialized");
  return rows[0].christmas;
}
