export type Service = { id: string; name: string; minutes: number; price: number; desc: string };

export const SERVICES: Service[] = [
  { id: "skinfade", name: "Tuns Skinfade", minutes: 45, price: 90, desc: "Degradé la zero, finisat cu briciul." },
  { id: "clasic", name: "Tuns Clasic", minutes: 40, price: 70, desc: "Foarfecă și mașină, styling inclus." },
  { id: "barba", name: "Contur Barbă", minutes: 30, price: 50, desc: "Contur precis, prosop cald, ulei." },
  { id: "vip", name: "Tuns + Barbă VIP", minutes: 60, price: 130, desc: "Pachetul complet, cu spălat și masaj." },
  { id: "copii", name: "Tuns Copii (sub 12)", minutes: 30, price: 50, desc: "Răbdare și o tunsoare reușită." },
  { id: "ras", name: "Ras Tradițional", minutes: 30, price: 60, desc: "Brici, spumă caldă, aftershave." },
];

export const SLOTS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

export const CONTACT = {
  address: "Str. Exemplu 12, București",
  phone: "+40 700 000 000",
  instagram: "https://instagram.com/stkbarbershop",
  facebook: "https://facebook.com/stkbarbershop",
  tiktok: "https://tiktok.com/@stkbarbershop",
  whatsapp: "https://wa.me/40700000000",
  hours: [
    ["Luni – Vineri", "10:00 – 20:00"],
    ["Sâmbătă", "10:00 – 16:00"],
    ["Duminică", "Închis"],
  ] as const,
};
