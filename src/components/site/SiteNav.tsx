import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Servicii" },
  { to: "/booking", label: "Programare" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-10 md:py-8">
      <Link to="/" className="font-display text-lg font-black tracking-tight">
        STKBARBERSHOP<span className="text-cobalt">.</span>
      </Link>
      <nav className="hidden gap-8 md:flex">
        {LINKS.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            activeOptions={{ exact: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <button
        aria-label="Meniu"
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-12 items-center justify-center md:hidden"
      >
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full border-y bg-background px-5 py-2 md:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="flex h-14 items-center border-b text-sm font-semibold uppercase tracking-[0.2em] last:border-0"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
