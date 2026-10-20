export type Service = {
  id: string;
  name: string;
  minutes: number;
  price: number;
  desc?: string;
  contents?: string;
};

export const SERVICES: Service[] = [
  { id: "skinfade", name: "Skin Fade", minutes: 60, price: 50, desc: "Tuns & styling — degradé până la piele." },
  { id: "clasic", name: "Tuns Clasic", minutes: 60, price: 40, desc: "Tuns & styling — foarfecă și mașină." },
  { id: "copii", name: "Tuns Copii", minutes: 60, price: 50, desc: "Tuns & styling pentru cei mici." },
  { id: "zero", name: "Tuns Zero", minutes: 60, price: 35, desc: "Tuns & styling — totul la zero." },
  { id: "tunsbarba", name: "Tuns Barbă", minutes: 20, price: 30, desc: "Barbă — tuns și aranjat." },
  { id: "conturbarba", name: "Contur Barbă", minutes: 15, price: 15, desc: "Barbă — contur precis." },
  { id: "masca", name: "Mască Neagră", minutes: 15, price: 10, desc: "Extra grooming." },
  { id: "vopsit", name: "Vopsit Barbă", minutes: 15, price: 10, desc: "Extra grooming." },
  { id: "pensat", name: "Pensat cu Lamă", minutes: 10, price: 10, desc: "Extra grooming." },
  { id: "streetlegend", name: "Street Legend", minutes: 80, price: 60, contents: "Tuns + Barbă" },
  { id: "theboss", name: "The Boss", minutes: 120, price: 80, contents: "Tuns + Barbă + Mască + Vopsit + Pensat" },
];

export const SLOTS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

export const CONTACT = {
  address: "Str. Exemplu 12, București",
  phone: "0770 481 246",
  instagram: "https://instagram.com/stkbarbershop",
  facebook: "https://facebook.com/stkbarbershop",
  tiktok: "https://tiktok.com/@stkbarbershop",
  whatsapp: "https://wa.me/40770481246",
  hours: [
    ["Luni – Vineri", "10:00 – 20:00"],
    ["Sâmbătă", "10:00 – 16:00"],
    ["Duminică", "Închis"],
  ] as const,
};
