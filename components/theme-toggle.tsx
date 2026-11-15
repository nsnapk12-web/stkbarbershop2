"use client";
import { useEffect, useState } from "react";
export function ThemeToggle() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/theme", {cache:"no-store", signal:controller.signal})
      .then(async r => { if (!r.ok) throw new Error(); const data = await r.json() as {christmas?: boolean}; if (typeof data.christmas !== "boolean") throw new Error(); setEnabled(data.christmas); })
      .catch(() => { if (!controller.signal.aborted) setMessage("Tema necesită configurarea inițială în Supabase."); });
    return () => controller.abort();
  }, []);
  async function toggle() {
    if (saving || enabled === null) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/admin", {method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action:"set-theme", christmas:!enabled})});
      const data = await response.json() as {christmas?: boolean; error?: string};
      if (!response.ok) throw new Error(data.error || "Tema nu a fost salvată.");
      if (typeof data.christmas !== "boolean") throw new Error("Răspuns invalid. Reîncearcă.");
      setEnabled(data.christmas);
      window.dispatchEvent(new Event("stk-theme-changed"));
      setMessage(data.christmas ? "Tema de Crăciun este activă pentru toți vizitatorii." : "Tema de Crăciun este dezactivată.");
    } catch(error) { setMessage(error instanceof Error ? error.message : "Conexiunea a eșuat. Încearcă din nou."); }
    finally { setSaving(false); }
  }
  return <section className="theme-control" aria-label="Aspectul siteului">
    <div><strong id="theme-label">Tema de Crăciun</strong><p>Accente de sărbătoare pe site.</p></div>
    <button className="theme-switch" role="switch" aria-labelledby="theme-label"
      aria-checked={enabled === true} disabled={saving || enabled === null} onClick={toggle}>
      <span />
    </button>
    <small role="status">{saving ? "Se salvează…" : message || (enabled === null ? "Se încarcă…" : enabled ? "Activată" : "Dezactivată")}</small>
  </section>;
}
