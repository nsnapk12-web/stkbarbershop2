import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Instagram, Facebook, MessageCircle, Music2, ArrowRight } from "lucide-react";
import logo from "@/assets/stk-logo.png.asset.json";
import { SiteNav } from "@/components/site/SiteNav";
import { CONTACT } from "@/lib/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Stkbarbershop — Barbershop premium în București" },
      { name: "description", content: "Tunsori clasice și moderne, contur de barbă impecabil. Programează-te online la Stkbarbershop." },
      { property: "og:title", content: "Stkbarbershop — Barbershop premium" },
      { property: "og:description", content: "Tunsori clasice și moderne, contur de barbă impecabil. Programează-te online." },
    ],
  }),
  component: Home,
});

function Home() {
  const socials = [
    { href: CONTACT.instagram, Icon: Instagram, label: "Instagram" },
    { href: CONTACT.facebook, Icon: Facebook, label: "Facebook" },
    { href: CONTACT.tiktok, Icon: Music2, label: "TikTok" },
    { href: CONTACT.whatsapp, Icon: MessageCircle, label: "WhatsApp" },
  ];
  return (
    <div className="min-h-screen">
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <SiteNav />
        <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-8 px-5 pb-8 md:grid-cols-[1fr_1.3fr_1fr] md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="order-2 max-w-xs md:order-1"
          >
            <p className="text-sm leading-relaxed text-muted-foreground">
              Experiență premium de îngrijire masculină. Tunsori clasice și moderne, contur de barbă impecabil și atenție obsesivă la detalii.
            </p>
            <Link to="/services" className="mt-5 inline-flex h-12 items-center gap-2 text-sm font-bold underline underline-offset-4">
              Vezi Serviciile <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="relative order-1 mx-auto flex aspect-square w-[78vw] max-w-[440px] items-center justify-center md:order-2">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-[6%] rounded-full bg-cobalt"
            />
            <motion.img
              src={logo.url}
              alt="Logo Stkbarbershop"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.8 }}
              className="relative w-[112%] max-w-none object-contain"
            />
          </div>

          <motion.h1
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.7 }}
            className="order-3 text-center font-display text-6xl font-black leading-[0.85] tracking-tighter md:text-right md:text-8xl"
          >
            stk.
            <br />
            sharp.
            <br />
            <span className="text-cobalt">cuts.</span>
          </motion.h1>
        </div>
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pb-6 md:px-10 md:pb-10">
          <div className="flex">
            {socials.map(({ href, Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex h-12 w-12 items-center justify-center text-muted-foreground transition-colors hover:text-foreground">
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
          <span className="text-sm font-medium">București, România</span>
        </div>
      </section>

      <section className="border-t px-5 py-20 text-center md:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Locul tău e la un click distanță</p>
        <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-black tracking-tight md:text-6xl">Pregătit pentru o tunsoare impecabilă?</h2>
        <Link
          to="/booking"
          className="mt-10 inline-flex h-16 w-full items-center justify-center gap-3 rounded-full bg-cobalt px-10 text-lg font-bold text-cobalt-foreground transition-transform hover:scale-[1.02] active:scale-[0.98] md:w-auto"
        >
          PROGRAMEAZĂ-TE ACUM <ArrowRight className="h-5 w-5" />
        </Link>
      </section>
    </div>
  );
}
