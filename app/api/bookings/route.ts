import { bookingDb, bookingJson as json, type Booking } from '../../../lib/booking-store';
import {SERVICES,SLOT_STEP_MINUTES,validServiceSelection} from '../../../lib/shop';
function slots(date:string,duration:number){const now=new Date();const local=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bucharest',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(now);const today=local.slice(0,10);const day=new Date(date+'T12:00:00Z').getUTCDay();if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<today||new Date(date).getTime()>new Date(today).getTime()+60*86400000||!day)return [];const threshold=date===today?Number(local.slice(11,13))*60+Number(local.slice(14,16))+60:0;return Array.from({length:600/SLOT_STEP_MINUTES},(_,i)=>600+i*SLOT_STEP_MINUTES).filter(t=>t>=threshold&&t+duration<=(day===6?960:1200));}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const date = params.get("date") || "";
  const duration = Number(params.get("duration"));
  if (!Number.isInteger(duration) || duration < 10 || duration > 600) {
    return json({ error: "Durată invalidă" }, 400);
  }
  const candidates = slots(date, duration);
  if (!candidates.length) return json([]);
  try {
    const response = await bookingDb("?" + new URLSearchParams({ date: "eq." + date, select: "start,end" }));
    if (!response.ok) throw new Error();
    const rows: Pick<Booking, "start" | "end">[] = await response.json() as Pick<Booking, "start" | "end">[];
    return json(candidates.filter(t => !rows.some(r => t < r.end && t + duration > r.start)));
  } catch {
    return json({ error: "Disponibilitatea nu a putut fi încărcată." }, 503);
  }
}

export async function POST(req: Request) {
  try {
    const b = await req.json() as Record<string, any>;
    const chosen = SERVICES.filter(s => Array.isArray(b.services) && b.services.includes(s.id));
    const duration = chosen.reduce((n, s) => n + s.minutes, 0);
    if (b.website || typeof b.name !== "string" || b.name.trim().length < 2 || b.name.length > 100 ||
        typeof b.phone !== "string" || !/^(\+40|0040|0)?7\d{8}$/.test(b.phone.replace(/[ .-]/g, "")) ||
        typeof b.date !== "string" || !validServiceSelection(chosen) || !slots(b.date, duration).includes(b.start)) {
      return json({ error: "Verifică datele și ora aleasă." }, 400);
    }
    const id = "STK-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const response = await bookingDb("", {
      method: "POST",
      body: JSON.stringify({ id, date: b.date, start: b.start, end: b.start + duration,
        name: b.name.trim(), phone: b.phone, services: chosen.map(s => s.id) }),
    });
    if (response.status === 409) return json({ error: "Ora tocmai a fost rezervată. Alege alta." }, 409);
    if (!response.ok) throw new Error();
    return json({ id });
  } catch {
    return json({ error: "Programarea nu a fost salvată. Încearcă din nou." }, 503);
  }
}
