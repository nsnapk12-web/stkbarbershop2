import './globals.css';
import Script from 'next/script';

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export const metadata = {
  title: 'STK Barbershop — Sharp. Simple. You.',
  description: 'Servicii de frizerie și programări online la STK Barbershop.',
};

// Run before the browser restores the scroll position or follows the old fragment.
const resetHomeOnReload = `
  if (location.pathname === '/' && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    window.addEventListener('pageshow', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        history.scrollRestoration = previousRestoration;
      }));
    }, { once: true });
  }
`;

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="ro">
    <head><script dangerouslySetInnerHTML={{ __html: resetHomeOnReload }} /></head>
    <body>{children}<Script src="/christmas.js" strategy="afterInteractive" /></body>
  </html>;
}
