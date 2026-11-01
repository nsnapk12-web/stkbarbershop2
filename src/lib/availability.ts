import { HOURS, MAX_DAYS_AHEAD, MIN_LEAD_MINUTES, SLOT_STEP_MINUTES, TIMEZONE } from "./shop";

export function bucharestParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? 0);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute") };
}
export function dateKey(date: Date) {
  const p = bucharestParts(date);
  return `${p.year}-${String(p.month).padStart(2,"0")}-${String(p.day).padStart(2,"0")}`;
}
export function dayNumber(key: string) { return Date.parse(`${key}T12:00:00Z`) / 86400000; }
export function dayOfWeek(key: string) { return new Date(`${key}T12:00:00Z`).getUTCDay(); }
export function addDays(key: string, count: number) { return dateKey(new Date((dayNumber(key) + count) * 86400000)); }
// Resolve wall-clock time using the actual Bucharest offset, including DST.
export function zonedInstant(key: string, time: string) {
  const [year, month, day] = key.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let instant = target;
  for (let i = 0; i < 3; i++) {
    const p = bucharestParts(new Date(instant));
    instant += target - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  return new Date(instant);
}
export type ExistingBooking = { start: Date | string; end: Date | string };
export function isBookableDay(key: string, now: Date) {
  const diff = dayNumber(key) - dayNumber(dateKey(now));
  return diff >= 0 && diff <= MAX_DAYS_AHEAD && !!HOURS[dayOfWeek(key)];
}
export function getAvailableSlots({ date, totalMinutes, existingBookings, now }: { date: Date | string; totalMinutes: number; existingBookings: ExistingBooking[]; now: Date }): string[] {
  const key = typeof date === "string" ? date : dateKey(date);
  if (!isBookableDay(key, now) || totalMinutes <= 0) return [];
  const hours = HOURS[dayOfWeek(key)];
  if (!hours) return [];
  const slots: string[] = [];
  for (let minute = hours[0] * 60; minute + totalMinutes <= hours[1] * 60; minute += SLOT_STEP_MINUTES) {
    const time = `${String(Math.floor(minute / 60)).padStart(2,"0")}:${String(minute % 60).padStart(2,"0")}`;
    const start = zonedInstant(key, time).getTime();
    const end = start + totalMinutes * 60000;
    if (start < now.getTime() + MIN_LEAD_MINUTES * 60000) continue;
    if (existingBookings.some(b => start < new Date(b.end).getTime() && end > new Date(b.start).getTime())) continue;
    slots.push(time);
  }
  return slots;
}