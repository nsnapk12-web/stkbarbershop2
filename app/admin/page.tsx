"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Booking } from "../../lib/booking-store";
import {bookingPrice} from '../../lib/holiday';
import { SERVICES } from "../../lib/shop";
import "./admin.css";
import { MaintenanceToggle } from "../../components/maintenance-toggle";
import { statusOf } from "../../lib/schedule";

const time = (n: number) => [Math.floor(n / 60), n % 60].map(v => String(v).padStart(2, "0")).join(":");
const day = (date: string) => new Intl.DateTimeFormat("ro-RO", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date + "T00:00:00Z"));

export default function Admin() {
  const [rows, setRows] = useState<Booking[] | null>(null);
  const [ready, setReady] = useState(false);
  const [edit, setEdit] = useState<Booking | null>(null);
  const [remove, setRemove] = useState<Booking | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [filter, setFilter] = useState<"upcoming"|"finished">("upcoming");
  const [now, setNow] = useState(Date.now);
  const request = useRef(0);
  const known = useRef<Set<string> | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 6500);
    return () => clearTimeout(timeout);
  }, [notice]);
  const signedIn = rows !== null;
  useEffect(() => {
    if (!signedIn || busy) return;
    const refresh = () => { if (!document.hidden) void load(); };
    const timer = window.setInterval(refresh, 3000);
    window.addEventListener("focus", refresh);
    return () => { clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [signedIn, busy]);
  const visible = (rows ?? []).filter(row => statusOf(row, now) === filter || (filter === "upcoming" && statusOf(row,now) === "active"));
  if (filter === "finished") visible.reverse();
  async function load() {
    const version = ++request.current;
    try {
      const response = await fetch("/api/admin", { cache: "no-store" });
      if (version !== request.current) return;
      setNow(Date.now());
      if (response.status === 401) { known.current = null; setRows(null); setNotice(""); }
      else if (response.ok) {
        const next = await response.json() as Booking[];
        if (version !== request.current) return;
        const previous = known.current;
        if (previous) {
          const added = next.filter(row => !previous.has(row.id));
          if (added.length === 1) setNotice("Programare nouă · " + day(added[0].date) + " · " + time(added[0].start) + " · " + added[0].name);
          if (added.length > 1) setNotice(added.length + " programări noi");
        }
        known.current = new Set(next.map(row => row.id));
        setRows(next);
      }
      else setMessage((await response.json() as { error: string }).error);
    } catch {
      setMessage("Conexiunea a eșuat. Încearcă din nou.");
    } finally {
      setReady(true);
    }
  }
  useEffect(() => { void load(); }, []);

  async function act(action: string, data: Record<string, unknown> = {}) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...data }) });
      if (!response.ok) {
        setMessage((await response.json() as { error: string }).error);
        if (response.status === 401 && action !== "login") await load();
        return;
      }
      if (action === "delete") { ++request.current; setRows(old => old?.filter(row => row.id !== data.id) ?? null); setNotice("Programarea a fost ștearsă."); }
      setEdit(null);
      setRemove(null);
      await load();
    } catch {
      setMessage("Conexiunea a eșuat. Încearcă din nou.");
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const [hour, minute] = String(form.get("time")).split(":").map(Number);
    void act("update", { id: edit?.id, date: form.get("date"), start: hour * 60 + minute,
      name: form.get("name"), phone: form.get("phone"), services: form.getAll("services") });
  }

  return <main className="stk-admin" data-xmas-no-snow>
    <header><div><p>STK BARBERSHOP</p><h1>Programări</h1></div>
      {rows && <button disabled={busy} onClick={() => act("logout")}>Ieși din cont</button>}</header>
    {notice && <aside className="agenda-toast" role="status">{notice}</aside>}
    {message && <p role="alert" className="admin-error">{message}</p>}
    {!ready ? <p>Se încarcă…</p> : !rows ? <form className="admin-card" onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void act("login", { email: form.get("email"), password: form.get("password") });
    }}>
      <label>Email admin<input name="email" type="email" autoComplete="username" required /></label>
      <label>Parolă admin<input name="password" type="password" autoComplete="current-password" required /></label>
      <button disabled={busy}>Intră</button>
    </form> : <>
      <MaintenanceToggle />
      <div className="agenda-filters" aria-label="Filtrează programările">
        {([["upcoming","Urmează"],["finished","Finalizate"]] as const).map(([key,label]) =>
          <button key={key} aria-pressed={filter===key} onClick={()=>{setFilter(key);setEdit(null);setRemove(null)}}>{label}</button>)}
      </div>
      {!visible.length && <p>Nu există programări în această listă.</p>}
      {visible.map((row,index) => <article className="admin-card" key={row.id}>
        <small>{statusOf(row,now)==="active" ? "În curs · " : filter==="upcoming" && index === visible.findIndex(item => statusOf(item,now)==="upcoming") ? "Următoarea programare · " : ""}{day(row.date)}</small>
        <h2 className="agenda-head"><time>{time(row.start)}</time><span>{row.name}</span></h2>
        <p>Până la {time(row.end % 1440)}{row.end >= 1440 ? " (ziua următoare)" : ""} · <a href={"tel:" + row.phone}>{row.phone}</a></p>
        <p>{row.services.map(id => SERVICES.find(s => s.id === id)?.name ?? id).join(", ")} · {bookingPrice(SERVICES.filter(s=>row.services.includes(s.id)),row.date,row.start)} lei</p>
        {edit?.id === row.id ? <form onSubmit={save}>
          <label>Nume<input name="name" defaultValue={row.name} required maxLength={100} /></label>
          <label>Telefon<input name="phone" type="tel" defaultValue={row.phone} required /></label>
          <label>Data<input name="date" type="date" defaultValue={row.date} required /></label>
          <label>Ora<input name="time" type="time" defaultValue={time(row.start)} required /></label>
          <fieldset><legend>Servicii</legend>{SERVICES.map(s => <label className="admin-check" key={s.id}>
            <input type="checkbox" name="services" value={s.id} defaultChecked={row.services.includes(s.id)} />{s.name}
          </label>)}</fieldset>
          {message && <p role="alert" className="admin-error">{message}</p>}
          <div className="admin-actions"><button disabled={busy}>Salvează</button><button type="button" disabled={busy} onClick={() => setEdit(null)}>Renunță</button></div>
        </form> : remove?.id === row.id ? <div className="admin-actions">
          <span>Ștergi această programare?</span><button disabled={busy} onClick={() => act("delete", { id: row.id })}>Da, șterge</button>
          <button disabled={busy} onClick={() => setRemove(null)}>Renunță</button>
        </div> : <div className="admin-actions">
          <button disabled={busy} onClick={() => { setRemove(null); setEdit(row); setMessage(""); }}>Editează</button>
          <button disabled={busy} onClick={() => { setEdit(null); setRemove(row); setMessage(""); }}>Șterge</button>
        </div>}
      </article>)}
    </>}
  </main>;
}

