import { describe, expect, it } from "vitest";
import { getAvailableSlots, zonedInstant } from "@/lib/availability";
import { SERVICES, packageSavings } from "@/lib/shop";
import { validateBookingForm, escapeCalendar } from "@/lib/booking-validation";
const slots = (date: string, now: string, totalMinutes = 120, existingBookings: { start: string; end: string }[] = []) => getAvailableSlots({ date, now: new Date(now), totalMinutes, existingBookings });
describe("Booking boundaries", () => {
  it("ends Saturday's 120-minute appointments by 16:00", () => { expect(slots("2026-11-07", "2026-11-01T08:00:00Z").at(-1)).toBe("14:00"); });
  it("closes Sundays", () => { expect(slots("2026-11-08", "2026-11-01T08:00:00Z")).toEqual([]); });
  it("requires 60 minutes of lead time", () => { expect(slots("2026-11-02", "2026-11-02T08:15:00Z", 60)[0]).toBe("11:30"); });
  it("uses 30-minute steps", () => { expect(slots("2026-11-02", "2026-11-01T08:00:00Z", 60).slice(0,3)).toEqual(["10:00", "10:30", "11:00"]); });
  it("excludes overlaps but allows adjacent bookings", () => { const result = slots("2026-11-02", "2026-11-01T08:00:00Z", 60, [{ start: "2026-11-02T09:00:00Z", end: "2026-11-02T10:00:00Z" }]); expect(result).not.toContain("10:30"); expect(result).not.toContain("11:00"); expect(result).toContain("10:00"); expect(result).toContain("12:00"); });
  it("rejects past days", () => { expect(slots("2026-10-31", "2026-11-01T08:00:00Z")).toEqual([]); });
  it("allows day 60 but not day 61", () => { expect(slots("2026-12-31", "2026-11-01T08:00:00Z")).toContain("10:00"); expect(slots("2027-01-01", "2026-11-01T08:00:00Z")).toEqual([]); });
  it("closes on the March DST Sunday and uses summer time Monday", () => { expect(slots("2026-03-29", "2026-03-28T08:00:00Z")).toEqual([]); expect(zonedInstant("2026-03-30", "10:00").getUTCHours()).toBe(7); });
  it("closes on the October DST Sunday and uses winter time Monday", () => { expect(slots("2026-10-25", "2026-10-24T08:00:00Z")).toEqual([]); expect(zonedInstant("2026-10-26", "10:00").getUTCHours()).toBe(8); });
  it("uses Bucharest's date at the UTC day boundary", () => { expect(slots("2026-11-02", "2026-11-01T22:30:00Z", 60)[0]).toBe("10:00"); });
});
describe("Owner's service rules", () => {
  it("keeps all haircuts at 60 minutes", () => { expect(SERVICES.filter(s => s.category === "tunsori").map(s => s.minutes)).toEqual([60,60,60,60]); });
  it("keeps child haircut at 50 lei and classic at 40 lei", () => { expect(SERVICES.find(s => s.id === "copii")?.price).toBe(50); expect(SERVICES.find(s => s.id === "clasic")?.price).toBe(40); });
  it("saves 10 lei with Street Legend", () => { const service = SERVICES.find(s => s.id === "streetlegend"); expect(service && packageSavings(service)).toBe(10); });
  it("saves 20 lei with The Boss", () => { const service = SERVICES.find(s => s.id === "theboss"); expect(service && packageSavings(service)).toBe(20); });
});
describe("Form validation", () => {
  const base = { name: "Ana", phone: "0770 481 246", email: "", website: "" };
  it("requires a name of at least two characters", () => { expect(validateBookingForm({ ...base, name: "A" }).name).not.toBe(""); expect(validateBookingForm({ ...base, name: "Al" }).name).toBe(""); });
  it("accepts Romanian mobile prefixes and separators", () => { for (const phone of ["0770 481 246", "+40-770.481.246", "0040770481246", "770481246"]) expect(validateBookingForm({ ...base, phone }).phone).toBe(""); expect(validateBookingForm({ ...base, phone: "0211234567" }).phone).not.toBe(""); });
  it("validates optional email", () => { expect(validateBookingForm(base).email).toBe(""); expect(validateBookingForm({ ...base, email: "ana@example.ro" }).email).toBe(""); expect(validateBookingForm({ ...base, email: "wrong" }).email).not.toBe(""); });
  it("escapes calendar delimiters and newlines", () => { expect(escapeCalendar("A,B;C\nD\\E")).toBe("A\\,B\\;C\\nD\\\\E"); });
});