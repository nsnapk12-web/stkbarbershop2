"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Booking } from "../../lib/booking-store";
import { SERVICES } from "../../lib/shop";
import "./admin.css";

const time = (n: number) => [Math.floor(n / 60), n % 60].map(v => String(v).padStart(2, "0")).join(":");
const day = (date: string) => new Intl.DateTimeFormat("ro-RO", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date + "T00:00:00Z"));

export default function Admin() {
  const [rows, setRows] = useState<Booking[] | null>(null);
  const [ready, setReady] = useState(false);
  const [edit, setEdit] = useState<Booking | null>(null);
  const [remove, setRemove] = useState<Booking | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const response = await fetch("/api/admin", { cache: "no-store" });
      if (response.status === 401) setRows(null);
      else if (response.ok) setRows(await response.json() as Booking[]);
      else setMessage((await response.json() as { error: string }).error);
    } catch {
      setMessage("Conexiunea a eșuat. Încearcă din nou.");
    } finally {
      setReady(true);
    }
  }
  useEffect(() => { void load(); }, []);

  async function act(action: string, data = {}) {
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

  return <main className="stk-admin">
    <header><div><p>STK BARBERSHOP</p><h1>Programări</h1></div>
      {rows && <button disabled={busy} onClick={() => act("logout")}>Ieși din cont</button>}</header>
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
      <p>{rows.length} programări</p>
      {!rows.length && <p>Nu există programări.</p>}
      {rows.map(row => <article className="admin-card" key={row.id}>
        <h2>{day(row.date)} · {time(row.start)}–{time(row.end)}</h2>
        <p><strong>{row.name}</strong> · <a href={"tel:" + row.phone}>{row.phone}</a></p>
        <p>{row.services.map(id => SERVICES.find(s => s.id === id)?.name ?? id).join(", ")}</p>
        <small>{row.id}</small>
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
