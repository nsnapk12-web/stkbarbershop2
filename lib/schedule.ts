import { openingHours } from './holiday';
import { LATE_SLOT_MIN_LEAD_MINUTES, MAX_DAYS_AHEAD, MIN_LEAD_MINUTES, SLOT_STEP_MINUTES, TIMEZONE, type Service } from "./shop";

const clock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
export function salonTime(instant = Date.now()) {
  const local = clock.format(instant);
  return { date: local.slice(0, 10), minute: Number(local.slice(11, 13)) * 60 + Number(local.slice(14, 16)) };
}
type Interval = { start: number; end: number };
const hasCut = (services: Service[]) => services.some(s => s.category === "tunsori" || s.category === "pachete");
export function schedule(date: string, services: Service[], rows: Interval[], now = Date.now()) {
  const today = salonTime(now);
  const stamp = Date.parse(date + "T00:00:00Z");
  const hours = openingHours(date);
  const slots: number[] = [];
  const occupied: number[] = [];
  const recommended = new Set<number>();
  if (!hours || !services.length || !Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0,10) !== date ||
      date < today.date || stamp > Date.parse(today.date) + MAX_DAYS_AHEAD * 86400000) return { slots, occupied, recommended: [] };
  const duration = services.reduce((sum,s) => sum + s.minutes, 0);
  const hair = hasCut(services);
  const step = hair ? SLOT_STEP_MINUTES : 15;
  const earliest = salonTime(now + MIN_LEAD_MINUTES * 60000);
  const lateEarliest = salonTime(now + LATE_SLOT_MIN_LEAD_MINUTES * 60000);
  for (let t = hours[0]*60; t < 1440 && t + duration <= hours[1]*60; t += step) {
    const cutoff = t >= 22 * 60 ? lateEarliest : earliest;
    if (date < cutoff.date || (date === cutoff.date && t < cutoff.minute)) continue;
    if (rows.some(row => t < row.end && t + duration > row.start)) occupied.push(t);
    else slots.push(t);
  }
  if (rows.length === 0 && slots.includes(13 * 60)) recommended.add(13 * 60);
  for (const row of rows) {
    const before = slots.filter(t => t + duration <= row.start).pop();
    const after = slots.find(t => t >= row.end);
    if (before !== undefined && row.start - before - duration < step) recommended.add(before);
    if (after !== undefined && after - row.end < step) recommended.add(after);
  }
  return { slots, occupied, recommended: [...recommended] };
}
export function statusOf(row: {date:string; start:number; end:number}, now: number) {
  const cutoff = salonTime(now - 12 * 3600000);
  const endDate = row.end >= 1440 ? new Date(Date.parse(row.date) + 86400000).toISOString().slice(0,10) : row.date;
  const endMinute = row.end % 1440;
  if (endDate < cutoff.date || endDate === cutoff.date && endMinute <= cutoff.minute) return "expired";
  const current = salonTime(now);
  if (endDate < current.date || endDate === current.date && endMinute <= current.minute) return "finished";
  if (row.date < current.date || row.date === current.date && row.start <= current.minute) return "active";
  return "upcoming";
}
