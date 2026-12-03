import { maintenanceRequest, themeRequest } from "../../../lib/site-theme";
import { bookingDb, bookingJson as json, type Booking } from "../../../lib/booking-store";
import { SERVICES, validServiceSelection } from "../../../lib/shop";

import { openingHours } from '../../../lib/holiday';
import { salonTime, statusOf } from "../../../lib/schedule";

const cookie = "stk_admin";
type AuthUser = { app_metadata?: { stk_admin?: boolean } };
type AuthSession = { access_token?: string; expires_in?: number; user?: AuthUser };

function authRequest(path: string, options: RequestInit = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase Auth is not configured");
  return fetch(new URL("/auth/v1/" + path, url), {
    ...options,
    cache: "no-store",
    headers: { apikey: key, "Content-Type": "application/json", ...options.headers },
  });
}

async function isAdmin(token: string) {
  const response = await authRequest("user", { headers: { Authorization: "Bearer " + token } });
  if (response.status === 401 || response.status === 403) return false;
  if (!response.ok) throw new Error("Supabase Auth unavailable");
  const user = await response.json() as AuthUser;
  return user.app_metadata?.stk_admin === true;
}

async function authenticated(req: Request) {
  const token = req.headers.get("cookie")?.split(";").map(part => part.trim())
    .find(part => part.startsWith(cookie + "="))?.slice(cookie.length + 1);
  return token ? isAdmin(token) : false;
}

function sessionResponse(token: string, maxAge: number) {
  const response = json({ ok: true });
  response.headers.set("Set-Cookie",
    `${cookie}=${token}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`);
  return response;
}

export async function GET(req: Request) {
  try {
    if (!await authenticated(req)) return json({ error: "Autentifică-te." }, 401);
    const bookings: Booking[] = [];
    const now = Date.now();
    const cutoff = salonTime(now - 36 * 3600000).date;
    for (let offset = 0; ; offset += 100) {
      const response = await bookingDb("?date=gte."+cutoff+"&order=date.asc,start.asc,id.asc&limit=100&offset=" + offset);
      if (!response.ok) throw new Error();
      const page: Booking[] = await response.json() as Booking[];
      bookings.push(...page.filter(row => statusOf(row,now) !== "expired"));
      if (page.length < 100) return json(bookings);
    }
  } catch {
    return json({ error: "Programările nu au putut fi încărcate." }, 503);
  }
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  // Netlify can forward the request with an internal URL.
  const productionOrigin = "https://stkbarbershop1.netlify.app";
  const sameOriginBrowser = req.headers.get("sec-fetch-site") === "same-origin" &&
    req.headers.get("content-type")?.split(";")[0].trim() === "application/json";
  if (!origin || (origin !== new URL(req.url).origin && origin !== productionOrigin && !sameOriginBrowser)) {
    return json({ error: "Cerere invalidă." }, 403);
  }
  try {
    const body = await req.json() as Record<string, any>;
    if (body.action === "logout") return sessionResponse("", 0);
    if (body.action === "login") {
      if (typeof body.email !== "string" || typeof body.password !== "string" ||
          body.email.length > 320 || body.password.length > 1024) {
        return json({ error: "Completează emailul și parola." }, 400);
      }
      if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
        return json({ error: "Conexiunea la Supabase lipsește din configurația serverului." }, 503);
      }
      const result = await authRequest("token?grant_type=password", {
        method: "POST",
        body: JSON.stringify({ email: body.email.trim(), password: body.password }),
      });
      if (!result.ok) {
        const problem = await result.json().catch(() => ({})) as {error_code?: string; code?: string} | null;
        const code = problem?.error_code ?? problem?.code;
        if (result.status === 429) return json({ error: "Prea multe încercări. Încearcă mai târziu." }, 429);
        if (code === "email_not_confirmed") return json({ error: "Confirmă adresa de email pentru a intra în cont." }, 403);
        if (code === "invalid_credentials") return json({ error: "Email sau parolă incorectă." }, 401);
        return json({ error: "Serviciul de autentificare Supabase nu este disponibil. Verifică setările proiectului." }, 503);
      }
      const session = await result.json() as AuthSession;
      if (!session.access_token || !session.user) return json({ error: "Supabase nu a returnat o sesiune validă." }, 503);
      if (session.user.app_metadata?.stk_admin !== true) {
        return json({ error: "Contul nu are acces de administrator." }, 403);
      }
      return sessionResponse(session.access_token, Math.max(1, Math.floor(session.expires_in ?? 3600)));
    }
    if (!await authenticated(req)) return json({ error: "Sesiunea a expirat. Autentifică-te din nou." }, 401);
    if (body.action === "set-theme") {
      if (typeof body.christmas !== "boolean") return json({error:"Setare invalidă."},400);
      const result = await themeRequest({method:"PATCH", headers:{Prefer:"return=representation"}, body:JSON.stringify({christmas:body.christmas})});
      if (!result.ok || !(await result.json() as {christmas:boolean}[]).length) return json({error:"Setarea nu a fost salvată. Verifică migrarea site_settings în Supabase."},503);
      return json({ok:true});
    }
    if (body.action === "set-maintenance") {
      if (typeof body.maintenance !== "boolean") return json({ error: "Setare invalidă." }, 400);
      const result = await maintenanceRequest({ method: "PATCH", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ maintenance: body.maintenance }) });
      if (!result.ok || !(await result.json() as { maintenance: boolean }[]).length) {
        return json({ error: "Setarea nu a fost salvată. Aplică migrarea de mentenanță în Supabase." }, 503);
      }
      return json({ ok: true });
    }
    if (typeof body.id !== "string" || !body.id.trim() || body.id.length > 256) return json({ error: "Cod invalid." }, 400);
    const query = "?" + new URLSearchParams({ id: "eq." + body.id });
    const headers = { Prefer: "return=representation" };
    let result: Response;
    if (body.action === "delete") {
      result = await bookingDb(query, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      if (!result.ok) return json({error: "Ștergerea a eșuat în baza de date. Verifică permisiunea DELETE pentru service_role."}, 503);
      return json({ok: true});
    } else if (body.action === "update") {
      const { date, start, name, phone, services } = body;
      const chosen = SERVICES.filter(s => Array.isArray(services) && services.includes(s.id));
      const previous = await bookingDb(query + "&select=start,end,services");
      if (!previous.ok) throw new Error();
      const [existing] = await previous.json() as Pick<Booking, "start"|"end"|"services">[];
      if (!existing) return json({error:"Programarea nu mai există."},404);
      const keepDuration = existing.services.length === chosen.length &&
        chosen.every(s => existing.services.includes(s.id));
      const duration = keepDuration ? existing.end - existing.start : chosen.reduce((sum,s) => sum + s.minutes, 0);
      const end = start + duration;
      const day = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + "T00:00:00Z") : null;
      const hours = day && openingHours(date);
      if (!day || !Number.isFinite(+day) || day.toISOString().slice(0, 10) !== date || !hours ||
          !Number.isInteger(start) || start >= 1440 || start < hours[0]*60 || end > hours[1]*60 ||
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
    if (result.status === 409 || (!result.ok && (await result.clone().json() as {code?:string}).code === "23P01")) return json({ error: "Intervalul se suprapune cu altă programare." }, 409);
    if (!result.ok) throw new Error();
    if (!(await result.json() as Booking[]).length) return json({ error: "Programarea nu mai există." }, 404);
    return json({ ok: true });
  } catch {
    return json({ error: "Operațiunea nu a putut fi finalizată." }, 503);
  }
}

