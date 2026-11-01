import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export function SiteFooter() {
  return <footer className="relative z-10 border-t px-5 py-6"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"><span>© Stkbarbershop</span><Button asChild variant="link" className="h-10 text-xs"><Link to="/privacy">Politica de confidențialitate</Link></Button></div></footer>;
}