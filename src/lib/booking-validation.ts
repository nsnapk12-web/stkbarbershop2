export type BookingForm = { name: string; phone: string; email: string; website: string };
export function validateBookingForm(form: BookingForm) {
  return {
    name: form.name.trim().length >= 2 ? "" : "Scrie numele tău",
    phone: /^(\+40|0040|0)?7\d{8}$/.test(form.phone.replace(/[\s.-]/g, "")) ? "" : "Introdu un număr de mobil valid, ex. 0770 481 246",
    email: !form.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? "" : "Adresa de email nu pare corectă",
  };
}
export function escapeCalendar(value: string) { return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,"); }