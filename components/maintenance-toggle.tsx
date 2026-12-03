"use client";

import { useEffect, useState } from "react";
import { Switch } from "./ui/switch";

export function MaintenanceToggle() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [configured, setConfigured] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/maintenance", { cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error();
      const state = await response.json() as { maintenance: boolean; configured: boolean };
      setEnabled(state.maintenance);
      setConfigured(state.configured);
    }).catch(() => setError("Starea nu poate fi citită. Verifică migrarea de mentenanță din Supabase."));
  }, []);

  async function toggle(maintenance: boolean) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set-maintenance", maintenance }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Setarea nu a fost salvată.");
      setEnabled(maintenance);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Setarea nu a fost salvată.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="admin-card maintenance-card" aria-label="Mentenanță">
    <div className="maintenance-copy">
      <strong>Mod mentenanță</strong>
      <p>Oprește temporar programările online pentru clienți.</p>
      {enabled !== null && <small role="status">{configured
        ? enabled ? "Activă · programările sunt oprite" : "Oprită · programările sunt disponibile"
        : "Aplică migrarea din Supabase pentru a activa această setare."}</small>}
    </div>
    <Switch
      className="maintenance-switch"
      checked={enabled ?? false}
      onCheckedChange={toggle}
      disabled={busy || enabled === null || !configured}
      aria-label="Activează modul mentenanță"
    />
    {error && <p className="admin-error maintenance-error" role="alert">{error}</p>}
  </section>;
}

