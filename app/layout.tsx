import './globals.css';
import Script from 'next/script';
export const metadata={title:'STK Barbershop — Sharp. Simple. You.',description:'Servicii de frizerie și programări online la STK Barbershop.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ro"><body>{children}<Script src="/christmas.js" strategy="afterInteractive" /></body></html>}
