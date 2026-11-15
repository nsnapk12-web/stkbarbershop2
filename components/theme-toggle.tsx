"use client";
import { useEffect, useState } from "react";
export function ThemeToggle() {
  const [enabled,setEnabled] = useState<boolean|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  useEffect(()=>{fetch("/api/theme",{cache:"no-store"}).then(async r=>{if(!r.ok) throw Error();setEnabled((await r.json() as {christmas:boolean}).christmas);}).catch(()=>setError("Setarea nu poate fi citită. Verifică migrarea site_settings în Supabase."));},[]);
  async function toggle() {
    setBusy(true); setError("");
    try {
      const r=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"set-theme",christmas:!enabled})});
      const data=await r.json() as {error?:string}; if(!r.ok) throw Error(data.error);
      setEnabled(!enabled); window.dispatchEvent(new Event("stk-theme-change"));
    } catch(e) {setError(e instanceof Error?e.message:"Salvarea a eșuat.");} finally {setBusy(false);}
  }
  return <section className="admin-card" data-xmas-no-snow>
    <div style={{display:"flex",justifyContent:"space-between",gap:16,alignItems:"center"}}>
      <div><strong>Ninsoare de Crăciun</strong><p style={{margin:"6px 0 0",fontSize:14}}>Activează efectul pentru toți vizitatorii.</p></div>
      <button type="button" role="switch" aria-checked={enabled===true} aria-label="Ninsoare de Crăciun" disabled={busy||enabled===null} onClick={toggle}>{busy?"Se salvează…":enabled?"Activată":"Oprită"}</button>
    </div>{error&&<p role="alert">{error}</p>}
  </section>;
}
