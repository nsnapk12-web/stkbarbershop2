import { bookingDb, bookingJson as json, type Booking } from '../../../lib/booking-store';
import {SERVICES,validServiceSelection} from '../../../lib/shop';
import { hasCut, schedule } from "../../../lib/schedule";
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const date = params.get("date") ?? "";
  const ids = (params.get("services") ?? "").split(",");
  const chosen = SERVICES.filter(s => ids.includes(s.id));
  if (!validServiceSelection(chosen)) return json({error: "Selectează serviciile."}, 400);
  try {
    const query = new URLSearchParams({date: "eq." + date, select: "start,end,services", order:"start.asc,id.asc"});
    const rows: Pick<Booking,"start"|"end"|"services">[] = [];
    for (let offset = 0; ; offset += 500) {
      const result = await bookingDb("?" + query + "&limit=500&offset=" + offset);
      if (!result.ok) throw new Error();
      const page = await result.json() as typeof rows;
      rows.push(...page);
      if (page.length < 500) break;
    }
    return json(schedule(date,chosen,rows));
  } catch {
    return json({error: "Disponibilitatea nu a putut fi încărcată."},503);
  }
}

export async function POST(req: Request) {
  try {
    const b = await req.json() as Record<string, any>;
    const chosen = SERVICES.filter(s => Array.isArray(b.services) && b.services.includes(s.id));
    const duration = chosen.reduce((n, s) => n + s.minutes, 0);
    if (b.website || typeof b.name !== "string" || b.name.trim().length < 2 || b.name.length > 100 ||
        typeof b.phone !== "string" || !/^(\+40|0040|0)?7\d{8}$/.test(b.phone.replace(/[ .-]/g, "")) ||
        typeof b.date !== "string" || !validServiceSelection(chosen) || !schedule(b.date, chosen, []).slots.includes(b.start)) {
      return json({ error: "Verifică datele și ora aleasă." }, 400);
    }
    // Recheck the selected interval even if the calendar was opened earlier.
    const query = new URLSearchParams({ date: "eq." + b.date, start: "lt." + (b.start + duration),
      end: "gt." + b.start, select: "start,end,services" });
    const matches = await bookingDb("?" + query);
    if (!matches.ok) throw new Error();
    const occupied = await matches.json() as Pick<Booking,"services">[];
    if (occupied.some(row => hasCut(SERVICES.filter(s => row.services.includes(s.id))) === hasCut(chosen))) {
      return json({error: "Ora tocmai a fost rezervată. Alege alta."}, 409);
    }
    const id = "STK-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const response = await bookingDb("", {
      method: "POST",
      body: JSON.stringify({ id, date: b.date, start: b.start, end: b.start + duration,
        name: b.name.trim(), phone: b.phone, services: chosen.map(s => s.id) }),
    });
    if (response.status === 409 || (!response.ok && (await response.clone().json() as {code?:string}).code === "23P01")) return json({ error: "Ora tocmai a fost rezervată. Alege alta." }, 409);
    if (!response.ok) throw new Error();
    return json({ id });
  } catch {
    return json({ error: "Programarea nu a fost salvată. Încearcă din nou." }, 503);
  }
}
