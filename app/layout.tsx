import './globals.css';
import './christmas.css';
import { ChristmasTheme } from '../components/christmas-theme';
export const metadata={title:'STK Barbershop — Sharp. Simple. You.',description:'Servicii de frizerie și programări online la STK Barbershop.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ro"><body><ChristmasTheme />{children}</body></html>}
