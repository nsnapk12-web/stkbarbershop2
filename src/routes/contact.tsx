import { createFileRoute } from "@tanstack/react-router";
import { Instagram, Facebook, MessageCircle, Music2, MapPin, Phone } from "lucide-react";
import { SiteNav } from "@/components/site/SiteNav";
import { CONTACT } from "@/lib/shop";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contact & Locație — Stkbarbershop" },
      { name: "description", content: "Adresă, program și contact Stkbarbershop, București." },
      { property: "og:title", content: "Contact & Locație — Stkbarbershop" },
      { property: "og:description", content: "Adresă, program și contact Stkbarbershop." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const socials = [
    { href: CONTACT.instagram, Icon: Instagram, label: "Instagram" },
    { href: CONTACT.facebook, Icon: Facebook, label: "Facebook" },
    { href: CONTACT.tiktok, Icon: Music2, label: "TikTok" },
    { href: CONTACT.whatsapp, Icon: MessageCircle, label: "WhatsApp" },
  ];
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 pt-6 md:grid-cols-2 md:px-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cobalt">Contact & Locație</p>
          <h1 className="mt-3 text-5xl font-extrabold  md:text-7xl">Ne vedem în scaun.</h1>
          <div className="mt-10 space-y-1 border-t">
            <a href={`https://maps.google.com/?q=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noreferrer" className="press-row flex min-h-14 items-center gap-3 border-b">
              <MapPin className="h-5 w-5 text-cobalt" /> {CONTACT.address}
            </a>
            <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="press-row flex min-h-14 items-center gap-3 border-b">
              <Phone className="h-5 w-5 text-cobalt" /> {CONTACT.phone}
            </a>
          </div>
          <h2 className="mt-10 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Program</h2>
          <dl className="mt-3 border-t">
            {CONTACT.hours.map(([d, h]) => (
              <div key={d} className="flex justify-between border-b py-4 text-sm">
                <dt>{d}</dt><dd className="font-mono">{h}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex gap-2">
            {socials.map(({ href, Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="press flex h-12 w-12 items-center justify-center rounded-full border transition-colors hover:border-cobalt hover:text-cobalt">
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
        <iframe
          title="Hartă Stkbarbershop"
          src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT.address)}&output=embed`}
          className="min-h-[360px] w-full rounded-2xl border grayscale md:min-h-full"
          loading="lazy"
        />
      </main>
    </div>
  );
}
