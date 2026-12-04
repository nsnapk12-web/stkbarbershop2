import { HOURS, type Service } from "./shop";

export function isHolidayOpening(date: string) {
  return date >= "2026-12-23" && date <= "2026-12-30" && date !== "2026-12-25" && date !== "2026-12-26";
}

export function openingHours(date: string): readonly [number, number] | null {
  if (date === "2026-12-25" || date === "2026-12-26" || (date >= "2026-12-31" && date <= "2027-01-05")) return null;
  if (isHolidayOpening(date)) return [9, date === "2026-12-24" || date === "2026-12-30" ? 24 : 25];
  return HOURS[new Date(date + "T00:00:00Z").getUTCDay()] ?? null;
}

export function bookingPrice(services: Service[], date: string, start: number | null) {
  const standard = services.reduce((sum, s) => sum + s.price, 0);
  const packageService = services.find(s => s.category === "pachete");
  if (isHolidayOpening(date)) {
    const late = start !== null && start >= 23 * 60;
    if (packageService?.id === "theboss") return 120;
    if (!late && date === "2026-12-27") return standard;
    if (packageService) return late ? 120 : 90;
    const cut = services.find(s => s.category === "tunsori");
    if (!cut) return standard;
    const beard = services.find(s => s.id === "tunsbarba");
    const extras = standard - cut.price - (beard?.price ?? 0);
    if (beard) return extras + (late ? 120 : 90);
    if (cut.id === "zero") return extras + (late ? 70 : 50);
    return extras + (late ? 100 : 70);
  }

  if (start === null || start < 22 * 60 || start >= 24 * 60) return standard;
  if (packageService?.id === "theboss") return 120;
  if (packageService?.id === "streetlegend") return 100;
  const cut = services.find(s => s.category === "tunsori");
  return cut ? standard - cut.price + 90 : standard;
}
