export function themeRequest(options: RequestInit = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase unavailable");
  return fetch(new URL("/rest/v1/site_settings?id=eq.main&select=christmas", url), {
    ...options, cache: "no-store", headers: {apikey:key,"Content-Type":"application/json",...options.headers}
  });
}

export function maintenanceRequest(options: RequestInit = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase unavailable");
  return fetch(new URL("/rest/v1/site_settings?id=eq.main&select=maintenance", url), {
    ...options, cache: "no-store", headers: { apikey: key, "Content-Type": "application/json", ...options.headers }
  });
}

export async function maintenanceState() {
  const response = await maintenanceRequest();
  if (!response.ok) {
    const problem = await response.json().catch(() => ({})) as { code?: string };
    // Keep existing bookings available until the new column migration is applied.
    if (problem.code === "42703") return { maintenance: false, configured: false };
    throw new Error("Maintenance setting unavailable");
  }
  const rows = await response.json() as { maintenance: boolean }[];
  if (!rows.length) throw new Error("Maintenance setting missing");
  return { maintenance: rows[0].maintenance === true, configured: true };
}

export async function maintenanceEnabled() {
  return (await maintenanceState()).maintenance;
}

