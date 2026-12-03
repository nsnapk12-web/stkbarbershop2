export type Service = {
  id: string;
  name: string;
  minutes: number;
  price: number;
  desc?: string;
  contents?: string;
  category: "tunsori" | "barba" | "extra" | "pachete";
  includes?: string[];
};

export const SERVICES: Service[] = [
  { id: "skinfade", category: "tunsori", name: "Skin Fade", minutes: 45, price: 50, desc: "Degradé până la piele" },
  { id: "clasic", category: "tunsori", name: "Tuns Clasic", minutes: 45, price: 40, desc: "Foarfecă și mașină" },
  { id: "zero", category: "tunsori", name: "Tuns Zero", minutes: 45, price: 35, desc: "Totul la zero" },
  { id: "copii", category: "tunsori", name: "Tuns Copii", minutes: 45, price: 50, desc: "Pentru cei mici" },
  { id: "tunsbarba", category: "barba", name: "Tuns Barbă", minutes: 15, price: 30, desc: "Tuns și aranjat" },
  { id: "conturbarba", category: "barba", name: "Contur Barbă", minutes: 15, price: 15, desc: "Contur barbă" },
  { id: "masca", category: "extra", name: "Mască Neagră", minutes: 15, price: 10, desc: "Mască neagră pentru curățarea pielii" },
  { id: "vopsit", category: "extra", name: "Vopsit Barbă", minutes: 15, price: 10, desc: "Vopsit barbă" },
  { id: "pensat", category: "extra", name: "Pensat cu Lamă", minutes: 15, price: 10, desc: "Pensat cu lamă" },
  // TODO: owner must confirm which haircut it includes.
  { id: "streetlegend", category: "pachete", name: "Street Legend", minutes: 60, price: 60, contents: "Tuns + Barbă", includes: ["clasic", "tunsbarba"] },
  { id: "theboss", category: "pachete", name: "The Boss", minutes: 60, price: 80, contents: "Tuns + Barbă + Mască + Vopsit + Pensat", includes: ["clasic", "tunsbarba", "masca", "vopsit", "pensat"] },
];

export const CATEGORIES = [{ id: "tunsori", label: "Tunsori" }, { id: "barba", label: "Barbă" }, { id: "extra", label: "Extra grooming" }, { id: "pachete", label: "Pachete" }] as const;
export function packageSavings(service: Service) {
  return (service.includes ?? []).reduce((sum, id) => sum + (SERVICES.find(s => s.id === id)?.price ?? 0), 0) - service.price;
}
export const TIMEZONE = "Europe/Bucharest";
export const SLOT_STEP_MINUTES = 60;
export const MAX_DAYS_AHEAD = 60;
export const MIN_LEAD_MINUTES = 60;
export const LATE_SLOT_MIN_LEAD_MINUTES = 15;
export const HOURS: Record<number, readonly [number, number] | null> = { 1: [10,24], 2: [10,24], 3: [10,24], 4: [10,24], 5: [10,24], 6: [10,24], 0: null };
export const WEEKDAYS = ["Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"];
export const hourLabel = (hour: number) => `${String(hour % 24).padStart(2, "0")}:00`;

export const CONTACT = {
  // TODO: replace with real address before launch
  address: "[ADRESA REALĂ]",
  mapUrl: "https://maps.app.goo.gl/L31u8xYuiLhccTxG7",
  phone: "0770 481 246",
  instagram: "https://www.instagram.com/stk.barbershop/",
  facebook: "https://facebook.com/stkbarbershop",
  tiktok: "https://tiktok.com/@stkbarbershop",
  whatsapp: "https://wa.me/40770481246",
  hours: [1,2,3,4,5,6,0].map(day => [WEEKDAYS[day], HOURS[day] ? `${hourLabel(HOURS[day][0])} – ${hourLabel(HOURS[day][1])}` : "Închis"]),
};

export function validServiceSelection(services: Service[]) {
  return services.length > 0 &&
    services.filter(service => service.category === "tunsori").length <= 1 &&
    (!services.some(service => service.category === "pachete") || services.length === 1);
}

export function toggleService(ids: string[], service: Service) {
  if (ids.includes(service.id)) return ids.filter(id => id !== service.id);
  if (service.category === "pachete") return [service.id];
  const retained = SERVICES.filter(item =>
    ids.includes(item.id) && item.category !== "pachete" &&
    !(service.category === "tunsori" && item.category === "tunsori")
  );
  return [...retained.map(item => item.id), service.id];
}
