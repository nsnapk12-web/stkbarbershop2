import { Link, useLocation } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/", label: "Acasă" },
  { to: "/services", label: "Servicii" },
  { to: "/booking", label: "Programare" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = useLocation({ select: (location) => location.pathname });
  const reduced = useReducedMotion();
  const close = useCallback(() => { setOpen(false); trigger.current?.focus(); }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    const onResize = () => { if (window.innerWidth >= 768) close(); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => { document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [open, close]);

  return (
    <header className="sticky top-0 z-30 w-full">
      <div aria-hidden className="glass pointer-events-none absolute inset-0" />
      <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-px bg-border transition-opacity duration-150", scrolled ? "opacity-100" : "opacity-0")} />
      <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-10 md:py-6">
        <Button asChild variant="bare" className="h-12 p-0 font-display text-base font-extrabold sm:text-lg">
          <Link to="/">STKBARBERSHOP<span className="text-cobalt">.</span></Link>
        </Button>
        <nav aria-label="Navigație principală" className="hidden items-center gap-6 md:flex">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} activeOptions={{ exact: true }} className="press flex h-12 items-center text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:underline data-[status=active]:decoration-cobalt data-[status=active]:decoration-2 data-[status=active]:underline-offset-4">{link.label}</Link>
          ))}
          {pathname !== "/booking" && <Button asChild variant="cobalt" className="h-12 px-5"><Link to="/booking">Programează-te</Link></Button>}
        </nav>
        <Button ref={trigger} variant="bare" size="icon" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Închide meniul" : "Meniu"} onClick={() => open ? close() : setOpen(true)} className="relative z-50 h-12 w-12 md:hidden">
          <AnimatePresence initial={false}>
            <motion.span key={open ? "close" : "menu"} initial={{ opacity: 0, rotate: reduced ? 0 : -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: reduced ? 0 : 90 }} transition={{ duration: 0.15 }} className="absolute flex items-center justify-center">
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </motion.span>
          </AnimatePresence>
        </Button>
        <AnimatePresence>
          {open && <>
            <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={close} className="fixed inset-0 z-40 bg-scrim md:hidden" />
            <motion.nav id="mobile-menu" aria-label="Meniu mobil" initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : 0.96, transition: { duration: 0.15, ease: "easeOut" } }} transition={reduced ? { duration: 0.15 } : { type: "spring", bounce: 0, duration: 0.25 }} className="glass absolute right-5 top-full z-50 mt-2 w-[min(calc(100vw-2.5rem),20rem)] origin-top-right rounded-2xl border p-3 shadow-menu md:hidden">
              {LINKS.map((link) => <Link key={link.to} to={link.to} onClick={close} activeOptions={{ exact: true }} className="press-row flex h-14 items-center px-3 text-sm font-semibold text-muted-foreground data-[status=active]:text-foreground data-[status=active]:underline data-[status=active]:decoration-cobalt data-[status=active]:decoration-2 data-[status=active]:underline-offset-4">{link.label}</Link>)}
              <Button asChild variant="cobalt" className="mt-2 h-12 w-full"><Link to="/booking" onClick={close}>Programează-te</Link></Button>
            </motion.nav>
          </>}
        </AnimatePresence>
      </div>
    </header>
  );
}
