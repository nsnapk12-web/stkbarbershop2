import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteNav } from "@/components/site/SiteNav";
import { SERVICES } from "@/lib/shop";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Servicii & Tarife — Stkbarbershop" },
      { name: "description", content: "Tunsori, barbă, ras tradițional. Prețuri și durate la Stkbarbershop." },
      { property: "og:title", content: "Servicii & Tarife — Stkbarbershop" },
      { property: "og:description", content: "Tunsori, barbă, ras tradițional. Prețuri și durate." },
    ],
  }),
  component: Services,
});

function Services() {
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-6 md:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cobalt">Servicii & Tarife</p>
        <h1 className="mt-3 text-5xl font-extrabold  md:text-7xl">Meniul casei.</h1>
        <ul className="mt-12 border-t">
          {SERVICES.map((s) => (
            <li key={s.id} className="flex items-start justify-between gap-6 border-b py-6">
              <div>
                <h2 className="text-xl font-bold">{s.name}</h2>
                {(s.contents ?? s.desc) && <p className="mt-1 text-sm text-muted-foreground">{s.contents ?? s.desc}</p>}
                <p className="mt-2 font-mono text-xs text-muted-foreground">{s.minutes} min</p>
              </div>
              <span className="whitespace-nowrap font-display text-2xl font-extrabold">{s.price} lei</span>
            </li>
          ))}
        </ul>
        <Link to="/booking" className="press mt-12 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-cobalt px-8 font-bold text-cobalt-foreground md:w-auto">
          Programează-te <ArrowRight className="h-4 w-4" />
        </Link>
      </main>
    </div>
  );
}
