import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import logo from "@/assets/stk-logo.png.asset.json";
import { SiteNav } from "@/components/site/SiteNav";
import { Button } from "@/components/ui/button";
import { OpeningStatus, ContactActions } from "@/components/site/OpeningStatus";
import { CONTACT, SERVICES, packageSavings, HOURS, hourLabel } from "@/lib/shop";

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const schema = { "@context": "https://schema.org", "@type": "BarberShop", name: "Stkbarbershop", telephone: CONTACT.phone, ...(CONTACT.address.includes("[") ? {} : { address: CONTACT.address }), openingHoursSpecification: Object.entries(HOURS).flatMap(([day, hours]) => hours ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: weekdays[Number(day)], opens: hourLabel(hours[0]), closes: hourLabel(hours[1]) }] : []), sameAs: [CONTACT.instagram, CONTACT.facebook, CONTACT.tiktok] };
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Stkbarbershop — Tunsori, barbă și grooming" },
    { name: "description", content: "Descoperă serviciile și pachetele Stkbarbershop. Alege tunsoarea, ziua și ora." },
    { property: "og:title", content: "Stkbarbershop — Tunsori, barbă și grooming" },
    { property: "og:description", content: "Servicii, pachete și programări la Stkbarbershop." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: logo.url }, { name: "twitter:image", content: logo.url },
  ] }), component: Home,
});
function Home() {
  const reduced = useReducedMotion();
  const entrance = (delay: number) => ({ initial: { opacity: 0, y: reduced ? 0 : 12 }, animate: { opacity: 1, y: 0 }, transition: reduced ? { duration: 0.12 } : { type: "spring" as const, bounce: 0, duration: 0.5, delay } });
  return <div className="min-h-screen"><SiteNav /><main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <section className="relative overflow-clip">
      <div className="mx-auto grid max-w-6xl items-center justify-items-center gap-3 px-5 pb-8 md:grid-cols-[1fr_1.3fr_1fr] md:gap-8 md:px-10 md:py-12">
        <motion.div {...entrance(0)} className="relative order-1 flex aspect-square w-[62vw] max-w-[400px] items-center justify-center md:order-2 md:w-full md:row-span-2"><div className="absolute inset-[6%] rounded-full bg-cobalt" /><img src={logo.url} alt="Logo Stkbarbershop" className="relative w-full object-contain" /></motion.div>
        <motion.h1 {...entrance(0.05)} className="order-2 text-center text-5xl font-extrabold leading-[0.94] md:order-3 md:text-right md:text-8xl">stk.<br className="hidden md:block" /> sharp.<br className="hidden md:block" /> <span className="text-cobalt">cuts.</span></motion.h1>
        <motion.p {...entrance(0.1)} className="order-3 max-w-xs text-center text-sm leading-relaxed text-muted-foreground md:order-1 md:text-left">Tunsori clasice și moderne, barbă și grooming. Alege stilul tău.</motion.p>
        <motion.div {...entrance(0.15)} className="order-4 flex flex-col items-center gap-1 md:col-start-1 md:row-start-2 md:items-start"><Button asChild variant="cobalt" className="h-12 px-7"><Link to="/booking">Programează-te <ArrowRight /></Link></Button><Button asChild variant="link" className="h-12"><Link to="/services">Vezi serviciile <ArrowRight /></Link></Button></motion.div>
      </div>
    </section>
    <section className="border-t px-5 py-12 md:px-10"><div className="mx-auto max-w-6xl"><h2 className="text-3xl font-extrabold">Pachete</h2><div className="mt-6 grid gap-4 md:grid-cols-2">{SERVICES.filter(s => s.category === "pachete").map(s => <Link key={s.id} to="/booking" search={{ service: s.id }} className="press-row relative rounded-lg border p-6"><div className="flex items-start justify-between gap-4"><h3 className="text-xl font-bold">{s.name}</h3><span className="whitespace-nowrap text-xl font-extrabold">{s.price} lei</span></div><p className="mt-2 text-sm text-muted-foreground">{s.contents}</p><div className="mt-5 flex items-center justify-between gap-3"><span className="font-mono text-xs text-muted-foreground">{s.minutes} min</span><span className="text-xs font-bold text-cobalt">Economisești {packageSavings(s)} lei</span><ArrowRight className="size-4" /></div></Link>)}</div></div></section>
    <section className="border-t px-5 py-12 md:px-10"><div className="mx-auto max-w-6xl"><h2 className="text-3xl font-extrabold">Vino la noi</h2><p className="mt-4 text-muted-foreground">{CONTACT.address}</p><OpeningStatus /><ContactActions /></div></section>
    {/* TODO: gallery with real photos from the owner */}
    <section className="border-t px-5 py-16 text-center"><p className="text-xs font-semibold uppercase text-muted-foreground">Locul tău e la un click distanță</p><h2 className="mx-auto mt-4 max-w-2xl text-4xl font-bold md:text-6xl">Pregătit pentru o tunsoare impecabilă?</h2><Button asChild variant="cobalt" className="mt-8 h-14 px-7"><Link to="/booking">Programează-te acum <ArrowRight /></Link></Button></section>
  </main></div>;
}
