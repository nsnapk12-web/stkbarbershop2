'use client';

import { Menu } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function MobileNavigation() {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const outside = (event: PointerEvent) => {
      if (!menu.contains(event.target as Node)) menu.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  return <details ref={ref} className="mobile-nav">
    <summary aria-label="Meniu principal"><Menu size={21} aria-hidden="true" /></summary>
    <nav aria-label="Navigare pe telefon" onClick={() => { if (ref.current) ref.current.open = false; }}>
      <a href="#servicii">Servicii</a>
      <a href="#experienta">Experiența STK</a>
      <a href="#contact">Contact</a>
    </nav>
  </details>;
}
