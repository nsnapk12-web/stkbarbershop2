import { createHmac, timingSafeEqual } from "node:crypto";
import { bookingDb, bookingJson as json, type Booking } from "../../../lib/booking-store";
import { SERVICES, validServiceSelection } from "../../../lib/shop";

const cookie = "stk_admin";
const ttl = 8 * 3600;
const sign = (value: string, key: string) => createHmac("sha256", key).update(value).digest("hex");
function equal(a: string, b: string, key: string) {
  return timingSafeEqual(Buffer.from(sign(a, key)), Buffer.from(sign(b, key)));
}
function authenticated(req: Request) {
  const key = process.env.ADMIN_SESSION_SECRET;
  const token = req.headers.get("cookie")?.split("; ").find(c => c.startsWith(cookie + "="))?.slice(cookie.length + 1);
  const [expires, signature] = token?.split(".") ?? [];
  return !!(key && signature && Number(expires) > Date.now() && equal(signature, sign(expires, key), key));
}

export async function GET(req: Request) {
  if (!authenticated(req)) return json({ error: "Autentifică-te." }, 401);
  try {
    const bookings: Booking[] = [];
    for (let offset = 0; ; offset += 100) {
      const response = await bookingDb("?order=date.desc,start.desc,id.asc&limit=100&offset=" + offset);
      if (!response.ok) throw new Error();
      const page: Booking[] = await response.json() as Booking[];
      bookings.push(...page);
      if (page.length < 100) return json(bookings);
    }
  } catch {
    return json({ error: "Programările nu au putut fi încărcate." }, 503);
  }
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  // Netlify can forward the request with an internal URL.
  const productionOrigin = "https://euphonious-meerkat-3630a9.netlify.app";
  if (!origin || (origin !== new URL(req.url).origin && origin !== productionOrigin)) {
    return json({ error: "Cerere invalidă." }, 403);
  }
  try {
    const body = await req.json() as Record<string, any>;
    const key = process.env.ADMIN_SESSION_SECRET;
    const password = process.env.ADMIN_PASSWORD;
    if (body.action === "login" || body.action === "logout") {
      if (!key || !password) return json({ error: "Accesul admin nu este configurat." }, 503);
      const login = body.action === "login";
      if (login && (typeof body.password !== "string" || !equal(body.password, password, key))) {
        return json({ error: "Parolă incorectă." }, 401);
      }
      const expires = String(Date.now() + ttl * 1000);
      const response = json({ ok: true });
      response.headers.set("Set-Cookie", `${cookie}=${login ? expires + "." + sign(expires, key) : ""}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${login ? ttl : 0}`);
      return response;
    }
    if (!authenticated(req)) return json({ error: "Sesiunea a expirat." }, 401);
    if (typeof body.id !== "string" || !/^STK-[0-9A-F]{8}$/.test(body.id)) return json({ error: "Cod invalid." }, 400);
    const query = "?id=eq." + body.id;
    const headers = { Prefer: "return=representation" };
    let result: Response;
    if (body.action === "delete") {
      result = await bookingDb(query, { method: "DELETE", headers });
    } else if (body.action === "update") {
      const { date, start, name, phone, services } = body;
      const chosen = SERVICES.filter(s => Array.isArray(services) && services.includes(s.id));
      const end = start + chosen.reduce((n, s) => n + s.minutes, 0);
      const day = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + "T00:00:00Z") : null;
      if (!day || !Number.isFinite(+day) || day.toISOString().slice(0, 10) !== date || !day.getUTCDay() ||
          !Number.isInteger(start) || start < 600 || end > (day.getUTCDay() === 6 ? 960 : 1200) ||
          typeof name !== "string" || name.trim().length < 2 || name.length > 100 ||
          typeof phone !== "string" || !/^(\+40|0040|0)?7\d{8}$/.test(phone.replace(/[ .-]/g, "")) ||
          !validServiceSelection(chosen)) {
        return json({ error: "Verifică numele, telefonul, serviciile și ora din programul frizeriei." }, 400);
      }
      result = await bookingDb(query, { method: "PATCH", headers,
        body: JSON.stringify({ date, start, end, name: name.trim(), phone, services: chosen.map(s => s.id) }) });
    } else {
      return json({ error: "Acțiune invalidă." }, 400);
    }
    if (result.status === 409) return json({ error: "Intervalul se suprapune cu altă programare." }, 409);
    if (!result.ok) throw new Error();
    if (!(await result.json() as Booking[]).length) return json({ error: "Programarea nu mai există." }, 404);
    return json({ ok: true });
  } catch {
    return json({ error: "Operațiunea nu a putut fi finalizată." }, 503);
  }
}
