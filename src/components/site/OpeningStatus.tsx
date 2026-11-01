import { useEffect, useState } from "react";
import { bucharestParts, dateKey, dayOfWeek, addDays } from "@/lib/availability";
import { HOURS, hourLabel, WEEKDAYS, CONTACT } from "@/lib/shop";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle } from "lucide-react";

export function useShopNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const timer = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(timer); }, []);
  return now;
}
export function OpeningStatus() {
  const now = useShopNow();
  if (!now) return <p className="mt-4 min-h-6" aria-live="polite" />;
  const key = dateKey(now), day = dayOfWeek(key), hours = HOURS[day];
  const p = bucharestParts(now), minute = p.hour * 60 + p.minute;
  const open = !!hours && minute >= hours[0] * 60 && minute < hours[1] * 60;
  let text = open && hours ? `Deschis acum · până la ${hourLabel(hours[1])}` : "";
  if (!open) {
    for (let offset = 0; offset <= 7; offset++) {
      const nextDay = dayOfWeek(addDays(key, offset)), nextHours = HOURS[nextDay];
      if (nextHours && (offset > 0 || minute < nextHours[0] * 60)) {
        const when = offset === 0 ? "azi" : offset === 1 ? "mâine" : WEEKDAYS[nextDay].toLowerCase();
        text = `Închis acum · se deschide ${when} la ${hourLabel(nextHours[0])}`; break;
      }
    }
  }
  return <p className="mt-4 flex min-h-6 items-center gap-2 text-sm text-muted-foreground" aria-live="polite"><span className={`size-2 shrink-0 rounded-full ${open ? "bg-status-open" : "bg-muted-foreground"}`} />{text}</p>;
}
export function ContactActions() {
  return <div className="mt-6 flex flex-wrap gap-3"><Button asChild variant="cobalt" className="h-12 px-6"><a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}><Phone />Sună</a></Button><Button asChild variant="outline" className="h-12 rounded-full px-6"><a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a></Button></div>;
}