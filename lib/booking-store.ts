export type Booking = {
  id: string;
  date: string;
  start: number;
  end: number;
  name: string;
  phone: string;
  services: string[];
};

export function bookingDb(query = "", options: RequestInit = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return fetch(new URL("/rest/v1/bookings" + query, url), {
    ...options,
    cache: "no-store",
    headers: { apikey: key, "Content-Type": "application/json", ...options.headers },
  });
}

export const bookingJson = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
