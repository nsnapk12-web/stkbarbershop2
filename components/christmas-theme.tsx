"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
export function ChristmasTheme() {
  const [enabled, setEnabled] = useState(false);
  const ornament = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    let loading = false;
    const controller = new AbortController();
    async function refresh() {
      if (loading || document.hidden) return;
      loading = true;
      try {
        const response = await fetch("/api/theme", {cache:"no-store", signal:controller.signal});
        if (!response.ok) return;
        const data = await response.json() as {christmas?: boolean};
        if (!cancelled && typeof data.christmas === "boolean") setEnabled(data.christmas);
      } catch {} finally { loading = false; }
    }
    void refresh();
    const timer = window.setInterval(refresh, 10000);
    window.addEventListener("focus", refresh);
    window.addEventListener("stk-theme-changed", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelled = true; controller.abort(); clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("stk-theme-changed", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("christmas", enabled);
    const media = gsap.matchMedia();
    if (enabled && ornament.current) {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(ornament.current, {opacity:0}, {opacity:1, duration:0.65, ease:"power2.out"});
        gsap.fromTo(".festive-light", {opacity:0.25}, {opacity:0.9, duration:1.2, stagger:0.07, ease:"sine.inOut", repeat:1, yoyo:true});
      }, ornament);
    }
    return () => { media.revert(); document.documentElement.classList.remove("christmas"); };
  }, [enabled]);
  if (!enabled) return null;
  return <div ref={ornament} className="christmas-trim" aria-hidden="true">
    <div className="festive-wire">{Array.from({length:13}, (_, i) => <i className="festive-light" key={i} />)}</div>
    <div className="festive-ornament festive-ornament-left"><span /></div>
    <div className="festive-ornament festive-ornament-right"><span /></div>
  </div>;
}
