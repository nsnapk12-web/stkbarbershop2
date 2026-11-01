import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, CalendarPlus, Share2, ArrowLeft, LoaderCircle } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { SiteNav } from "@/components/site/SiteNav";
import { ContactActions, useShopNow } from "@/components/site/OpeningStatus";
import { SERVICES, CATEGORIES, CONTACT, packageSavings, MAX_DAYS_AHEAD } from "@/lib/shop";
import { getAvailableSlots, dateKey, dayNumber, dayOfWeek, addDays, isBookableDay, zonedInstant } from "@/lib/availability";
import { validateBookingForm, escapeCalendar, type BookingForm } from "@/lib/booking-validation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
const searchSchema = z.object({ service: z.string().refine(id => SERVICES.some(s => s.id === id)).optional().catch(undefined) });
export const Route = createFileRoute("/booking")({
  validateSearch: search => searchSchema.parse(search),
  head: () => ({ meta: [{ title: "Programare online — Stkbarbershop" }, { name: "description", content: "Alege serviciile, ziua și ora la Stkbarbershop." }, { property: "og:title", content: "Programare online — Stkbarbershop" }, { property: "og:description", content: "Servicii, calendar și datele programării tale." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Booking,
});
const MONTHS = ["Ianuarie","Februarie","Martie","Aprilie","Mai","Iunie","Iulie","August","Septembrie","Octombrie","Noiembrie","Decembrie"];
const DAYS = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];
const STEPS = ["Serviciu", "Dată & Oră", "Date"];
const emptyForm: BookingForm = { name: "", phone: "", email: "", website: "" };
type Ticket = { id: string };
function Booking() {
  const { service } = Route.useSearch();
  const reduced = useReducedMotion(), now = useShopNow();
  const [step, setStep] = useState(0), [direction, setDirection] = useState(1);
  const [picked, setPicked] = useState<string[]>(service ? [service] : []);
  const [date, setDate] = useState<string | null>(null), [time, setTime] = useState<string | null>(null);
  const [form, setForm] = useState<BookingForm>(emptyForm), [touched, setTouched] = useState<Record<string, boolean>>({});
  const [ticket, setTicket] = useState<Ticket | null>(null), [submitting, setSubmitting] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const chosen = SERVICES.filter(s => picked.includes(s.id));
  const total = chosen.reduce((sum, s) => sum + s.price, 0), minutes = chosen.reduce((sum, s) => sum + s.minutes, 0);
  // TODO: Part 3 supplies persisted bookings and an atomic reservation check.
  const slots = date && now ? getAvailableSlots({ date, totalMinutes: minutes, existingBookings: [], now }) : [];
  const errors = validateBookingForm(form);
  const validForm = !Object.values(errors).some(Boolean) && !form.website;
  const canNext = step === 0 ? chosen.length > 0 : step === 1 ? !!date && !!time && slots.includes(time) : validForm;
  const helper = canNext ? "" : ["Alege cel puțin un serviciu", "Alege ziua și ora", "Completează numele și telefonul"][step];
  useEffect(() => { if (step > 0) heading.current?.focus(); }, [step]);
  useEffect(() => { if (time && !slots.includes(time)) setTime(null); }, [date, minutes, now, time]);
  const go = (nextStep: number) => { setDirection(nextStep > step ? 1 : -1); setStep(nextStep); };
  const next = async () => {
    if (step === 2) setTouched({ name: true, phone: true, email: true });
    if (!canNext || submitting) return;
    if (step < 2) { go(step + 1); return; }
    setSubmitting(true);
    try {
      // TODO: Mark confirmed only after Part 3 saves a real booking.
      const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), n => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32]).join("");
      setTicket({ id: `STK-${code}` });
    } catch { toast.error("Nu am putut pregăti programarea. Încearcă din nou."); }
    finally { setSubmitting(false); }
  };
  const reset = () => { setTicket(null); go(0); setPicked([]); setDate(null); setTime(null); setForm(emptyForm); setTouched({}); };
  if (ticket && date && time) return <Confirmation ticket={ticket} date={date} time={time} total={total} minutes={minutes} name={form.name} services={chosen.map(s => s.name)} onReset={reset} />;
  const variants = { enter: (d: number) => ({ opacity: 0, x: reduced ? 0 : 24 * d }), center: { opacity: 1, x: 0 }, exit: (d: number) => ({ opacity: 0, x: reduced ? 0 : -24 * d }) };
  return <div className="min-h-screen pb-36"><SiteNav /><main className="mx-auto max-w-3xl px-5 pt-2 md:px-10"><ol className="flex gap-2">{STEPS.map((label, i) => <li key={label} aria-current={i === step ? "step" : undefined} className="flex-1"><div className={cn("h-px", i <= step ? "bg-cobalt" : "bg-border")} /><span className={cn("mt-2 block text-xs font-semibold uppercase", i === step ? "text-foreground" : "text-muted-foreground")}>{i+1}. {label}</span></li>)}</ol>
    <div className="relative mt-8"><AnimatePresence initial={false} mode="popLayout" custom={direction}><motion.div key={step} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={reduced ? { duration: 0.12 } : { type: "spring", bounce: 0, duration: 0.35 }}>
      <h1 ref={heading} tabIndex={-1} className="text-4xl font-extrabold outline-none md:text-5xl">{["Ce facem azi?", "Când vii?", "Cum te cheamă?"][step]}</h1>
      {step === 0 && <div className="mt-7">{CATEGORIES.map(category => <section key={category.id} className="mb-6"><h2 className="border-b py-3 text-xs font-bold uppercase text-muted-foreground">{category.label}</h2><ul>{SERVICES.filter(s => s.category === category.id).map(s => {
        const on = picked.includes(s.id); const included = on && chosen.some(pack => pack.includes?.includes(s.id));
        return <li key={s.id}><Button variant="bare" aria-pressed={on} onClick={() => setPicked(p => on ? p.filter(id => id !== s.id) : [...p, s.id])} className="press-row flex h-auto min-h-16 w-full items-center gap-3 whitespace-normal border-b px-0 py-4 text-left"><span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border", on && "border-cobalt bg-cobalt text-cobalt-foreground")}>{on && <Check />}</span><span className="min-w-0 flex-1"><span className="block font-bold">{s.name}</span><span className="block text-xs text-muted-foreground">{s.contents ?? s.desc}</span><span className="block font-mono text-xs text-muted-foreground">{s.minutes} min</span>{s.includes && <span className="mt-1 block text-xs font-bold text-cobalt">Economisești {packageSavings(s)} lei</span>}</span><span className="shrink-0 font-display font-extrabold">{s.price} lei</span></Button>{included && <p className="py-2 pl-9 text-xs text-cobalt">Deja inclus în pachet</p>}</li>;
      })}</ul></section>)}</div>}
      {step === 1 && <><div className="mt-7 grid items-start gap-5 md:grid-cols-[1.2fr_1fr]"><MonthCalendar value={date} now={now} onChange={key => { setDate(key); setTime(null); }} /><div className="rounded-lg border p-4"><p className="mb-3 text-sm text-muted-foreground">{date ? "Alege ora" : "Alege mai întâi o zi"}</p>{date && !slots.length && <p className="text-sm text-muted-foreground">Nu mai sunt ore libere în ziua asta. Încearcă altă zi.</p>}{(slots.length > 8 ? [{ label: "Dimineața", times: slots.filter(t => t < "12:00") }, { label: "După-amiaza", times: slots.filter(t => t >= "12:00") }] : [{ label: "", times: slots }]).filter(group => group.times.length).map(group => <div key={group.label} className="mb-3">{group.label && <h2 className="mb-2 text-xs font-semibold text-muted-foreground">{group.label}</h2>}<div className="grid grid-cols-3 gap-2 md:grid-cols-2">{group.times.map(t => <Button key={t} variant="bare" aria-pressed={time === t} onClick={() => setTime(t)} className={cn("h-12 rounded-lg border px-2 font-mono", time === t ? "border-cobalt bg-cobalt text-cobalt-foreground" : "hover:border-cobalt")}>{t}</Button>)}</div></div>)}</div></div><p className="mt-3 text-sm text-muted-foreground">Durata ta: {minutes} min</p></>}
      {step === 2 && <form id="booking-details" noValidate onSubmit={event => { event.preventDefault(); void next(); }} className="mt-7 space-y-7">{([["name", "Nume complet", "text", "name"], ["phone", "Telefon", "tel", "tel"], ["email", "Email (opțional)", "email", "email"]] as const).map(([key, label, type, ac]) => <div key={key}><label htmlFor={key} className="text-xs font-semibold uppercase text-muted-foreground">{label}</label><input id={key} name={key} type={type} autoComplete={ac} inputMode={type === "tel" ? "tel" : undefined} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} onBlur={() => setTouched(t => ({ ...t, [key]: true }))} aria-invalid={!!touched[key] && !!errors[key]} aria-describedby={touched[key] && errors[key] ? `${key}-error` : undefined} className="mt-1 h-12 w-full border-0 border-b border-input bg-transparent text-lg outline-hidden focus:border-cobalt" />{touched[key] && errors[key] && <p id={`${key}-error`} className="mt-2 text-sm text-destructive">{errors[key]}</p>}</div>)}<input name="website" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} className="sr-only" tabIndex={-1} aria-hidden="true" autoComplete="off" /><p className="text-xs leading-relaxed text-muted-foreground">Folosim numele, telefonul și emailul doar pentru a gestiona programarea ta. Detalii în <Link to="/privacy" className="underline underline-offset-4">Politica de confidențialitate</Link>.</p></form>}
    </motion.div></AnimatePresence></div></main>
    <div className="glass safe-bottom fixed inset-x-0 bottom-0 z-20 border-t"><div className="mx-auto flex max-w-3xl items-center gap-3 px-5 pt-3 md:px-10">{step > 0 && <Button variant="outline" size="icon" onClick={() => go(step - 1)} aria-label="Înapoi" className="size-12 shrink-0 rounded-full"><ArrowLeft /></Button>}<div className="min-w-0 flex-1"><p className="text-xl font-extrabold">{total} lei</p><p className="text-xs text-muted-foreground">{chosen.length ? `${chosen.length} servicii · ${minutes} min` : "Niciun serviciu ales"}</p></div><Button variant="cobalt" type={step === 2 ? "submit" : "button"} form={step === 2 ? "booking-details" : undefined} onClick={step === 2 ? undefined : () => void next()} disabled={!canNext || submitting} className="h-12 shrink-0 px-5">{submitting ? <><LoaderCircle className="animate-spin motion-reduce:animate-none" />Se confirmă…</> : step === 2 ? "Confirmă" : "Continuă"}</Button></div><p aria-live="polite" className="mx-auto mt-1 min-h-4 max-w-3xl px-5 text-xs text-muted-foreground md:px-10">{helper}</p></div>
  </div>;
}
function MonthCalendar({ value, onChange, now }: { value: string | null; onChange: (date: string) => void; now: Date | null }) {
  const [view, setView] = useState<string | null>(value ? value.slice(0,7) : null);
  useEffect(() => { if (!view && now) setView(dateKey(now).slice(0,7)); }, [view, now]);
  if (!view || !now) return <div className="aspect-square rounded-lg border p-4" />;
  const [year, month] = view.split("-").map(Number), first = `${view}-01`;
  const offset = (dayOfWeek(first)+6)%7, count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const today = dateKey(now), last = addDays(today, MAX_DAYS_AHEAD);
  const monthKey = (offset: number) => dateKey(new Date(Date.UTC(year, month - 1 + offset, 1, 12))).slice(0,7);
  return <div className="rounded-lg border p-4"><div className="mb-3 flex items-center justify-between"><Button variant="bare" size="icon" disabled={view <= today.slice(0,7)} onClick={() => setView(monthKey(-1))} aria-label="Luna anterioară" className="size-11"><ChevronLeft /></Button><span className="font-semibold">{MONTHS[month-1]} {year}</span><Button variant="bare" size="icon" disabled={dayNumber(`${monthKey(1)}-01`) > dayNumber(last)} onClick={() => setView(monthKey(1))} aria-label="Luna următoare" className="size-11"><ChevronRight /></Button></div><div className="grid grid-cols-7 gap-1 text-center">{DAYS.map(d => <span key={d} className="py-1 text-xs text-muted-foreground">{d}</span>)}{Array.from({ length: offset }, (_, i) => <span key={`empty-${i}`} />)}{Array.from({ length: count }, (_, index) => { const key = `${view}-${String(index+1).padStart(2,"0")}`, disabled = !isBookableDay(key, now), selected = value === key; return <Button key={key} variant="bare" disabled={disabled} aria-pressed={selected} aria-label={new Date(`${key}T12:00:00Z`).toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Bucharest" })} onClick={() => onChange(key)} className={cn("relative mx-auto aspect-square h-auto w-full max-w-11 rounded-lg p-0 text-sm disabled:text-muted-foreground/40", selected ? "bg-cobalt font-bold text-cobalt-foreground" : "hover:bg-muted", dayOfWeek(key) === 6 && !selected && "border border-border")}>{index+1}{key === today && <span className="absolute bottom-1 size-1 rounded-full bg-current" />}</Button>; })}</div></div>;
}
function Confetti() {
  const reduced = useReducedMotion();
  const pieces = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.4, rot: Math.random() * 360, dur: 2.2 + Math.random() * 1.5, blue: i % 3 !== 0,
  })), []);
  if (reduced) return null;
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: "105vh", opacity: [1, 1, 0], rotate: p.rot }}
          transition={{ duration: p.dur, delay: p.delay, ease: "easeIn" }}
          className={cn("absolute top-0 h-3 w-1.5 rounded-xs", p.blue ? "bg-cobalt" : "bg-foreground")}
          style={{ left: `${p.left}%` }}
        />
      ))}
    </div>
  );
}

function Confirmation({ ticket, date, time, total, minutes, name, services, onReset }: { ticket: Ticket; date: string; time: string; total: number; minutes: number; name: string; services: string[]; onReset: () => void }) {
  const reduced = useReducedMotion();
  const dateStr = new Date(`${date}T12:00:00Z`).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Bucharest" });
  const text = `Stkbarbershop\n${ticket.id}\n${name}\n${dateStr} · ${time}\n${services.join(", ")}\n${minutes} min · ${total} lei\nSolicitare nesalvată. Contactează salonul pentru confirmare.`;
  const saveCalendar = () => {
    const start = zonedInstant(date,time), end = new Date(start.getTime() + minutes * 60000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Stkbarbershop//Programare//RO", "BEGIN:VEVENT", `UID:${ticket.id}@stkbarbershop`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`, `SUMMARY:${escapeCalendar(`Stkbarbershop – ${services.join(", ")}`)}`, `DESCRIPTION:${escapeCalendar(text)}`, `LOCATION:${escapeCalendar(CONTACT.address)}`, "STATUS:TENTATIVE", "BEGIN:VALARM", "TRIGGER:-PT60M", "ACTION:DISPLAY", "DESCRIPTION:Programare Stkbarbershop", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
    // Fold at UTF-8 octet boundaries, per RFC 5545.
    const fold = (line: string) => { let result = "", size = 0; for (const ch of line) { const bytes = new TextEncoder().encode(ch).length; if (size + bytes > 75) { result += "\r\n "; size = 1; } result += ch; size += bytes; } return result; };
    download(new Blob([lines.map(fold).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }), `${ticket.id}.ics`);
  };
  const share = async () => { try { if (navigator.share) await navigator.share({ title: "Programare Stkbarbershop", text }); else { await navigator.clipboard.writeText(text); toast.success("Copiat"); } } catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) toast.error("Nu am putut distribui. Încearcă din nou."); } };
  return <div className="min-h-screen bg-muted"><SiteNav />{!reduced && <Confetti />}<main className="flex justify-center px-5 pb-16"><motion.div initial={{ opacity: 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0.12 } : { type: "spring", duration: 0.4, bounce: 0 }} className="w-full max-w-sm"><div className="ticket-notch rounded-lg bg-card p-6"><div className="flex flex-col items-center text-center"><motion.div initial={{ scale: reduced ? 1 : 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduced ? { duration: 0.12 } : { type: "spring", duration: 0.3, bounce: 0 }} className="flex size-14 items-center justify-center rounded-full bg-cobalt text-cobalt-foreground"><Check className="size-7" /></motion.div><h1 className="mt-4 text-2xl font-extrabold">Mulțumim, {name.trim().split(" ")[0]}!</h1>{/* TODO: use confirmed language only after a real booking is saved in Part 3. */}<p className="mt-2 text-sm text-muted-foreground">Solicitarea nu este încă salvată. Contactează salonul pentru confirmare.</p></div><div className="my-6 border-t border-dashed" /><div className="grid grid-cols-2 gap-5 text-sm"><div><p className="text-xs text-muted-foreground">Data</p><p className="mt-1 font-semibold">{dateStr}</p></div><div className="text-right"><p className="text-xs text-muted-foreground">Ora</p><p className="mt-1 font-mono font-semibold">{time}</p></div><div className="col-span-2 border-y py-4">{services.map(s => <p key={s} className="font-semibold">{s}</p>)}<p className="mt-2 font-mono text-xs text-muted-foreground">{minutes} min</p></div><div className="col-span-2 flex justify-between font-bold"><span>Total</span><span>{total} lei</span></div></div><div className="my-6 border-t border-dashed" /><p className="text-center font-mono text-2xl font-bold">{ticket.id}</p><p className="mt-2 text-center text-xs text-muted-foreground">Păstrează codul — îl poți spune la intrare.</p></div><div className="mt-5 grid grid-cols-2 gap-3"><Button variant="cobalt" onClick={saveCalendar} className="h-12 px-2"><CalendarPlus />În calendar</Button><Button variant="outline" onClick={() => void share()} className="h-12 rounded-full px-2"><Share2 />Distribuie</Button></div><div className="mt-7"><p className="text-sm font-semibold">Trebuie să schimbi ceva?</p><ContactActions /></div><div className="mt-4 flex justify-between"><Button variant="link" onClick={onReset} className="h-12 px-0">Altă programare</Button><Button asChild variant="link" className="h-12 px-0"><Link to="/">Acasă</Link></Button></div></motion.div></main></div>;
}
function download(blob: Blob, filename: string) { const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
