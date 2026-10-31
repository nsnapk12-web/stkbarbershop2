import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, CalendarPlus, Download, ArrowLeft } from "lucide-react";
import { SiteNav } from "@/components/site/SiteNav";
import { SERVICES, SLOTS } from "@/lib/shop";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/booking")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Programare online — Stkbarbershop" },
      { name: "description", content: "Alege serviciul, ziua și ora. Programare rapidă la Stkbarbershop." },
      { property: "og:title", content: "Programare online — Stkbarbershop" },
      { property: "og:description", content: "Alege serviciul, ziua și ora în câteva secunde." },
    ],
  }),
  component: Booking,
});

const MONTHS = ["Ianuarie","Februarie","Martie","Aprilie","Mai","Iunie","Iulie","August","Septembrie","Octombrie","Noiembrie","Decembrie"];
const DAYS = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];
const STEPS = ["Serviciu", "Dată & Oră", "Date"];

type Ticket = { id: string; barcode: string };

function Booking() {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [ticket, setTicket] = useState<Ticket | null>(null);

  const chosen = SERVICES.filter((s) => picked.includes(s.id));
  const total = chosen.reduce((a, s) => a + s.price, 0);
  const minutes = chosen.reduce((a, s) => a + s.minutes, 0);

  const canNext =
    (step === 0 && chosen.length > 0) ||
    (step === 1 && date && time) ||
    (step === 2 && form.name.trim().length > 1 && form.phone.replace(/\D/g, "").length >= 9);

  const next = () => {
    if (!canNext) return;
    if (step < 2) return setStep(step + 1);
    const rnd = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
    setTicket({ id: `STK-${rnd(6)}`, barcode: rnd(13) });
  };

  const reset = () => {
    setTicket(null); setStep(0); setPicked([]); setDate(null); setTime(null); setForm({ name: "", phone: "", email: "" });
  };

  if (ticket && date && time)
    return <Confirmation ticket={ticket} date={date} time={time} total={total} minutes={minutes} name={form.name} services={chosen.map((s) => s.name)} onReset={reset} />;

  return (
    <div className="min-h-screen pb-32">
      <SiteNav />
      <main className="mx-auto max-w-3xl px-5 pt-2 md:px-10">
        <ol className="flex gap-2">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className="flex-1">
              <div className={cn("h-px w-full", i <= step ? "bg-cobalt" : "bg-border")} />
              <span className={cn("mt-2 block text-xs font-semibold uppercase tracking-[0.14em]", i === step ? "text-foreground" : "text-muted-foreground")}>
                {i + 1}. {s}
              </span>
            </li>
          ))}
        </ol>

        <div className="grid"><AnimatePresence initial={false}>
          <motion.div key={step} initial={{ opacity: 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : 12 }} transition={{ duration: reduced ? 0.12 : 0.2 }} className="col-start-1 row-start-1 mt-10">
            {step === 0 && (
              <>
                <h1 className="text-4xl font-extrabold  md:text-5xl">Ce facem azi?</h1>
                <ul className="mt-8 border-t">
                  {SERVICES.map((s) => {
                    const on = picked.includes(s.id);
                    return (
                      <li key={s.id}>
                        <Button variant="bare"
                          aria-pressed={on}
                          onClick={() => setPicked((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))}
                          className="press-row flex min-h-16 w-full items-center gap-4 border-b py-4 text-left"
                        >
                          <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors", on && "border-cobalt bg-cobalt text-cobalt-foreground")}>
                            {on && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span className="flex-1">
                            <span className="block font-bold">{s.name}</span>
                            {s.contents && <span className="block text-xs text-muted-foreground">{s.contents}</span>}
                            <span className="font-mono text-xs text-muted-foreground">{s.minutes} min</span>
                          </span>
                          <span className="font-display font-extrabold">{s.price} lei</span>
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {step === 1 && (
              <>
                <h1 className="text-4xl font-extrabold  md:text-5xl">Când vii?</h1>
                <div className="mt-8 grid gap-4 md:grid-cols-[1.2fr_1fr]">
                  <MonthCalendar value={date} onChange={(d) => { setDate(d); setTime(null); }} />
                  <div className="rounded-2xl border p-4">
                    <p className="mb-3 text-sm text-muted-foreground">{date ? "Alege ora" : "Alege mai întâi o zi"}</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2">
                      {SLOTS.map((t) => (
                        <Button variant="bare"
                          key={t}
                          aria-pressed={time === t}
                          disabled={!date}
                          onClick={() => setTime(t)}
                          className={cn(
                            "h-12 rounded-lg border font-mono text-sm transition-colors disabled:opacity-40",
                            time === t ? "border-cobalt bg-cobalt text-cobalt-foreground" : "hover:border-foreground",
                          )}
                        >
                          {t}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <h1 className="text-4xl font-extrabold  md:text-5xl">Cum te cheamă?</h1>
                <div className="mt-8 space-y-8">
                  {([
                    ["name", "Nume complet", "text", "name"],
                    ["phone", "Telefon", "tel", "tel"],
                    ["email", "Email (opțional)", "email", "email"],
                  ] as const).map(([k, label, type, ac]) => (
                    <label key={k} className="block">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
                      <input
                        type={type}
                        autoComplete={ac}
                        inputMode={type === "tel" ? "tel" : undefined}
                        value={form[k]}
                        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                        className="mt-1 h-12 w-full border-0 border-b border-input bg-transparent text-lg outline-hidden transition-colors focus:border-cobalt"
                      />
                    </label>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence></div>
      </main>

      <div className="glass fixed inset-x-0 bottom-0 z-20 border-t">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3 md:px-10">
          {step > 0 && (
            <Button variant="bare" onClick={() => setStep(step - 1)} aria-label="Înapoi" className="press flex h-12 w-12 shrink-0 items-center justify-center rounded-full border">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div className="flex-1">
            <p className="font-display text-xl font-extrabold">{total} lei</p>
            <p className="text-xs text-muted-foreground">
              {chosen.length ? `${chosen.length} serviciu${chosen.length > 1 ? "i" : ""} • ${minutes} min` : "Niciun serviciu ales"}
            </p>
          </div>
          <Button variant="cobalt"
            onClick={next}
            disabled={!canNext}
            className="h-12 rounded-full bg-cobalt px-7 font-bold text-cobalt-foreground transition-opacity disabled:opacity-30"
          >
            {step === 2 ? "Confirmă" : "Continuă"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function MonthCalendar({ value, onChange }: { value: Date | null; onChange: (d: Date) => void }) {
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);
  const [view, setView] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const offset = (view.getDay() + 6) % 7;
  const daysIn = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysIn }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1))];
  const isPastMonth = view <= new Date(today.getFullYear(), today.getMonth(), 1);

  return (
    <div className="rounded-2xl border p-4">
      <div className="mb-3 flex items-center justify-between">
        <Button variant="bare" disabled={isPastMonth} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} aria-label="Luna anterioară" className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-semibold">{MONTHS[view.getMonth()]} {view.getFullYear()}</span>
        <Button variant="bare" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} aria-label="Luna următoare" className="flex h-11 w-11 items-center justify-center rounded-full">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {DAYS.map((d) => <span key={d} className="py-1 text-xs text-muted-foreground">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const disabled = d < today || d.getDay() === 0;
          const sel = value?.toDateString() === d.toDateString();
          return (
            <Button variant="bare"
              key={i}
              aria-label={d.toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              aria-pressed={sel}
              disabled={disabled}
              onClick={() => onChange(d)}
              className={cn(
                "relative mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-lg text-sm transition-colors disabled:text-muted-foreground/40",
                sel ? "bg-foreground font-bold text-background" : !disabled && "hover:bg-muted",
              )}
            >
              {d.getDate()}
              {d.toDateString() === today.toDateString() && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-cobalt" />}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function Barcode({ code }: { code: string }) {
  const bars = code.split("").flatMap((c, i) => [1 + (Number(c) % 3), 1 + ((Number(c) + i) % 2)]);
  return (
    <svg viewBox={`0 0 ${bars.reduce((a, b) => a + b + 1, 0)} 40`} className="h-14 w-full" preserveAspectRatio="none" aria-hidden>
      {bars.reduce<{ x: number; el: React.ReactElement[] }>((acc, w, i) => {
        if (i % 2 === 0) acc.el.push(<rect key={i} x={acc.x} y={0} width={w} height={40} className="fill-foreground" />);
        acc.x += w + 1;
        return acc;
      }, { x: 0, el: [] }).el}
    </svg>
  );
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

function Confirmation(props: { ticket: Ticket; date: Date; time: string; total: number; minutes: number; name: string; services: string[]; onReset: () => void }) {
  const reduced = useReducedMotion();
  const { ticket, date, time, total, minutes, name, services, onReset } = props;
  const dateStr = `${date.getDate()} ${(MONTHS[date.getMonth()] ?? "").slice(0, 3)} ${date.getFullYear()}`;

  const start = new Date(date); const [h = 0, m = 0] = time.split(":").map(Number); start.setHours(h, m);
  const end = new Date(start.getTime() + minutes * 60000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const saveCalendar = () => {
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `UID:${ticket.id}@stkbarbershop`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`, `SUMMARY:Stkbarbershop – ${services.join(", ")}`, `DESCRIPTION:Rezervare ${ticket.id}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    download(new Blob([ics], { type: "text/calendar" }), `${ticket.id}.ics`);
  };
  const saveTicket = () => {
    const txt = `STKBARBERSHOP\nRezervare ${ticket.id}\n${name}\n${dateStr} • ${time}\n${services.join("\n")}\nTotal: ${total} lei\nCod: ${ticket.barcode}`;
    download(new Blob([txt], { type: "text/plain" }), `tichet-${ticket.id}.txt`);
  };

  return (
    <div className="min-h-screen bg-muted">
      <SiteNav />
      <Confetti />
      <main className="flex justify-center px-5 pb-16">
        <motion.div
          initial={{ opacity: 0, y: reduced ? 0 : 30, scale: reduced ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduced ? 0.12 : 0.4, type: "spring", bounce: 0 }}
          className="w-full max-w-sm"
        >
          <div className="ticket-notch rounded-3xl bg-card p-7 [--notch:62%]">
            <div className="flex flex-col items-center text-center">
              <motion.div initial={{ scale: reduced ? 1 : 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reduced ? 0.12 : 0.3, type: "spring", bounce: 0 }} className="flex h-14 w-14 items-center justify-center rounded-full bg-cobalt text-cobalt-foreground">
                <Check className="h-7 w-7" strokeWidth={3} />
              </motion.div>
              <h1 className="mt-4 text-2xl font-extrabold">Mulțumim, {name.split(" ")[0]}!</h1>
              <p className="mt-1 text-sm text-muted-foreground">Programarea ta este confirmată.</p>
            </div>
            <div className="my-6 border-t border-dashed" />
            <div className="grid grid-cols-2 gap-y-5 text-sm">
              <Field label="ID Rezervare" value={ticket.id} mono />
              <Field label="Total" value={`${total} lei`} right big />
              <Field label="Data" value={dateStr} />
              <Field label="Ora" value={time} right />
            </div>
            <div className="mt-5 rounded-xl bg-muted p-4 text-sm">
              {services.map((s) => <p key={s} className="font-semibold">{s}</p>)}
              <p className="mt-1 font-mono text-xs text-muted-foreground">{minutes} min</p>
            </div>
            <div className="my-6 border-t border-dashed" />
            <Barcode code={ticket.barcode} />
            <p className="mt-2 text-center font-mono text-xs tracking-[0.4em] text-muted-foreground">{ticket.barcode}</p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="cobalt" onClick={saveCalendar} className="flex h-12 items-center justify-center gap-2 rounded-full bg-cobalt text-sm font-bold text-cobalt-foreground">
              <CalendarPlus className="h-4 w-4" /> În calendar
            </Button>
            <Button variant="bare" onClick={saveTicket} className="flex h-12 items-center justify-center gap-2 rounded-full border bg-card text-sm font-bold">
              <Download className="h-4 w-4" /> Descarcă
            </Button>
          </div>
          <div className="mt-4 flex justify-between text-sm">
            <Button variant="bare" onClick={onReset} className="h-12 underline underline-offset-4">Altă programare</Button>
            <Link to="/" className="press flex h-12 items-center underline underline-offset-4">Acasă</Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function Field({ label, value, right, mono, big }: { label: string; value: string; right?: boolean; mono?: boolean; big?: boolean }) {
  return (
    <div className={cn(right && "text-right")}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-semibold", mono && "font-mono", big && "font-display text-lg font-extrabold")}>{value}</p>
    </div>
  );
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
