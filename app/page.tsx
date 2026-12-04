'use client';
import {MobileNavigation} from '../components/mobile-navigation';
import {BarberPole} from '../components/barber-pole';
import {BookingConfirmation} from '@/components/booking-confirmation';
import {BookingContactFields} from '@/components/booking-contact-fields';
import {MotionConfig} from 'framer-motion';
import {LiquidButton} from '@/components/ui/liquid-glass-button';
import {BookingProgress} from '@/components/ui/tubelight-navbar';
import {BookingServices} from '../components/booking-services';
import {ArrowDown, Check, MapPin, X} from 'lucide-react';
import {useState,useEffect,useRef} from 'react';
import './schedule.css';
import './booking-picker.css';
import BookingCalendar from '../components/booking-calendar';
import {Reveal, ServiceGroup} from '../components/site-motion';
import {bookingPrice, isHolidayOpening} from '../lib/holiday';
import {CONTACT,SERVICES,CATEGORIES,toggleService} from '../lib/shop';
const time=(n:number)=>`${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;
export default function Page(){const dialogRef=useRef<HTMLDialogElement>(null);const [direction,setDirection]=useState(1);const [open,setOpen]=useState(false),[step,setStep]=useState(1),[ids,setIds]=useState<string[]>([]),[date,setDate]=useState(''),[slot,setSlot]=useState<number|null>(null),[slots,setSlots]=useState<number[]>([]),[name,setName]=useState(''),[phone,setPhone]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[confirmed,setConfirmed]=useState(false),[loading,setLoading]=useState(false);const selected=SERVICES.filter(s=>ids.includes(s.id)),duration=selected.reduce((n,s)=>n+s.minutes,0),price=bookingPrice(selected,date,slot);useEffect(()=>{const d=dialogRef.current;if(open){d?.showModal();document.body.style.overflow='hidden'}else{d?.close();document.body.style.overflow=''}return()=>{document.body.style.overflow=''}},[open]);
const [occupied,setOccupied] = useState<number[]>([]);
const [recommended, setRecommended] = useState<number[]>([]);
const serviceKey = ids.join(",");
const showingTimes = open && step >= 2 && !confirmed && !busy;
const slotRef = useRef(slot);
slotRef.current = slot;
useEffect(() => {
  if (!showingTimes || !date || !serviceKey) return;
  const controller = new AbortController();
  let pending = false;
  async function refresh() {
    if (pending || document.hidden) return;
    pending = true;
    try {
      const params = new URLSearchParams({date, services: serviceKey});
      const response = await fetch("/api/bookings?" + params, {cache:"no-store", signal:controller.signal});
      if (!response.ok) {
        const problem = await response.json() as { error?: string; maintenance?: boolean };
        if (problem.maintenance) {
          if (controller.signal.aborted) return;
          setSlots([]);
          setRecommended([]);
          setOccupied([]);
          setError(problem.error ?? "Programările sunt temporar oprite pentru mentenanță.");
          return;
        }
        throw new Error(problem.error);
      }
      const data = await response.json() as {slots:number[]; occupied:number[]; recommended:number[]};
      if (controller.signal.aborted) return;
      setError(current => current === "Nu putem actualiza orele. Reîncercăm automat." ||
        current.startsWith("Programările sunt temporar oprite") ? "" : current);
      setSlots(data.slots);
      setRecommended(data.recommended);
      setOccupied(data.occupied ?? []);
      const current = slotRef.current;
      if (current !== null && !data.slots.includes(current)) {
        setSlot(null);
        setStep(2);
        setError("Ora aleasă nu mai este disponibilă. Alege o altă oră.");
      }
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error && reason.message
        ? reason.message : "Nu putem actualiza orele. Reîncercăm automat.");
    } finally {
      pending = false;
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  void refresh();
  const timer = window.setInterval(refresh, 3000);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("focus", refresh);
  return () => {
    controller.abort();
    clearInterval(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("focus", refresh);
  };
}, [showingTimes, date, serviceKey]);
function clearTimes() {
  setSlots([]); setOccupied([]); setRecommended([]); setSlot(null); setLoading(true); setError("");
}
function book(id?:string){clearTimes();setDate('');setIds(id?[id]:[]);setConfirmed(false);setDirection(1);setStep(1);setError('');setOpen(true)}async function submit(){setBusy(true);setError('');try{const r=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({services:ids,date,start:slot,name,phone})});const v=await r.json() as {ok?:boolean;error?:string};if(!r.ok){if(r.status===409){clearTimes();setStep(2)}throw Error(v.error)}setConfirmed(true)}catch(e:any){setError(e.message)}finally{setBusy(false)}}return <MotionConfig reducedMotion="user"><a className="skip-link" href="#main-content">Sari la conținut</a><header><a className="logo" href="#">stk<span>.</span></a><nav><a href="#servicii">Servicii</a><a href="#experienta">Experiența STK</a><a href="#contact">Contact</a></nav><LiquidButton className="primary small" onClick={()=>book()}>Programează-te </LiquidButton><MobileNavigation/></header><main id="main-content"><section className="hero"><Reveal hero className="hero-copy"><div className="eyebrow">STK BARBERSHOP · ATENȚIE LA FIECARE DETALIU</div><h1>Un look fresh.<br/><span>În stilul tău.</span></h1><p>Tunsori precise. Contururi curate.<br/>Un singur frizer. Toată atenția pentru tine.</p><div className="actions"><LiquidButton className="primary" onClick={()=>book()}>Alege-ți ora </LiquidButton><a href="#servicii" className="discover-services">Descoperă serviciile <ArrowDown size={15} aria-hidden="true"/></a></div></Reveal><Reveal hero media><BarberPole/></Reveal><div className="herofoot"><span>01 / STILUL ÎNCEPE AICI</span><span>Programare online. Simplu. Direct.</span></div></section><section id="servicii" className="section"><Reveal><div className="eyebrow">MENIUL TĂU DE GROOMING</div><div className="sectionhead"><h2>Detaliile fac<br/>diferența.</h2><p>Alege ce ți se potrivește.<br/>Noi ne ocupăm de restul.</p></div></Reveal><div className="services">{CATEGORIES.filter(c=>c.id!=='pachete').map(c=><ServiceGroup key={c.id}><h3>{c.label}</h3>{SERVICES.filter(s=>s.category===c.id).map(s=><button className="service" key={s.id} onClick={()=>book(s.id)}><div><strong>{s.name}</strong><small>{s.desc} · {s.minutes} min</small></div><b>{s.price} <small>lei</small> </b></button>)}</ServiceGroup>)}</div></section><section className="packages section"><Reveal><div className="eyebrow">PACHETE STK</div><h2>Un ritual complet.</h2></Reveal><Reveal className="cards">{SERVICES.filter(s=>s.category==='pachete').map((s,i)=><article key={s.id} className={i?'dark':''}><span className="package-number">0{i+1}</span><h3>{s.name}</h3><p>{s.contents}</p><div className="cardbottom"><div><strong>{s.price}</strong> lei <small> / {s.minutes} min</small></div><button onClick={()=>book(s.id)} aria-label={'Alege '+s.name}>Alege pachetul</button></div></article>)}</Reveal></section><section id="experienta" className="experience section"><Reveal media><div className="wordmark">stk.</div></Reveal><Reveal><div className="eyebrow">UN FRIZER. O SEMNĂTURĂ.</div><h2>Timp pentru tine.<br/>Grijă pentru detalii.</h2><p>De la un tuns clasic la un skin fade, alegerea îți aparține. La STK, fiecare programare are timpul ei, iar tu ai toată atenția frizerului.</p><a href="#servicii">Găsește-ți stilul</a></Reveal></section><section id="contact" className="section contact"><Reveal><div className="eyebrow">NE VEDEM LA STK</div><h2>Locul tău.<br/>Ora ta.</h2><LiquidButton className="primary" onClick={()=>book()}>Fă-ți o programare</LiquidButton><a className="location-link" href={CONTACT.mapUrl} target="_blank" rel="noreferrer"><MapPin size={17} aria-hidden="true"/>Vezi locația frizeriei în Google Maps</a></Reveal></section></main><footer><a className="logo" href="#">stk.</a><span>© {new Date().getFullYear()} STK Barbershop</span><a href="https://www.instagram.com/stk.barbershop/" target="_blank" rel="noreferrer">Instagram</a></footer><dialog ref={dialogRef} onCancel={()=>setOpen(false)} aria-label="Programare online">{open&&<div className={"booking "+(confirmed?"is-success":step===1?"service-selection":"")} ><button className="close" onClick={()=>setOpen(false)} aria-label="Închide"><X size={20} aria-hidden="true"/></button>{confirmed?<BookingConfirmation name={name} date={date} time={time(slot!)} duration={duration} price={price} services={selected.map(service=>service.name)} onClose={()=>setOpen(false)}/>:<><div className="eyebrow">PROGRAMARE ONLINE</div><h2>{step===1?"Cu ce începem?":step===2?"Când ne vedem?":"Aproape gata."}</h2><p className="booking-intro">{step===1?"Poți alege o tunsoare cu servicii extra sau un pachet.":step===2?"Alege ziua și ora care îți convin. Programările se fac cu minimum 3 ore în avans.":"Completează datele pentru confirmare."}</p><BookingProgress step={step}/><div key={step} className={"booking-stage "+(direction<0?"backward":"forward")}>{step===1?<BookingServices selectedIds={ids} date={date} start={slot} onSelect={service=>{clearTimes();setIds(previous=>toggleService(previous,service))}}/>:step===2?<><BookingCalendar value={date} onChange={value=>{if(value!==date){clearTimes();setDate(value)}}}/>{date&&!loading&&<div className="time-picker"><h3>Alege momentul tău</h3><p className="pricing-note">Tarifele diferite sunt afișate lângă ora respectivă.</p>{recommended.length>0 && <p className="recommend-note">Orele cu contur albastru sunt libere și recomandate.</p>}{[{label:'Dimineața',from:0,to:720},{label:'După-amiaza',from:720,to:1020},{label:'Seara',from:1020,to:1440}].map(group=>{const times=[...slots,...occupied].sort((a,b)=>a-b).filter(t=>t>=group.from&&t<group.to);return times.length?<div className="time-group" key={group.label}><p>{group.label}</p><div className="slots">{times.map(t=><button key={t} disabled={occupied.includes(t)} aria-pressed={slot===t} aria-label={time(t)+(occupied.includes(t)?', ocupată':'')+(recommended.includes(t)?', oră recomandată':'')} className={[slot===t?'chosen':'',recommended.includes(t)?'recommended':''].join(' ')} onClick={()=>setSlot(t)}>{time(t)}{(isHolidayOpening(date)||t>=22*60)&&<small> · {bookingPrice(selected,date,t)} lei</small>}{slot===t&&<Check className="slot-check" size={14} aria-hidden="true"/>}</button>)}</div></div>:null})}</div>}<p role="status">{loading?'Se verifică disponibilitatea…':date&&!slots.length?'Nu sunt ore disponibile. Alege altă zi.':''}</p></>:<><BookingContactFields name={name} phone={phone} onNameChange={setName} onPhoneChange={setPhone}/><div className="receipt">{selected.map(s=>s.name).join(' + ')}<p>{new Date(date+'T12:00:00').toLocaleDateString('ro-RO',{day:'numeric',month:'long',year:'numeric'})} · {time(slot!)} · {duration} min</p></div><a className="booking-location" href={CONTACT.mapUrl} target="_blank" rel="noreferrer"><MapPin size={17} aria-hidden="true"/><span><small>Locația frizeriei</small><strong>Deschide Google Maps</strong></span></a><p className="muted">Numele și telefonul sunt stocate pentru gestionarea programării. Pentru acces, modificare sau ștergere, contactează frizeria la 0770 481 246.</p></>}</div><p role="alert" className="error">{error}</p><p className="booking-guidance" aria-live="polite">{step===1?(ids.length?selected.map(s=>s.name).join(" + "):"Selectează un serviciu pentru a continua."):step===2?(slot===null?"Alege o zi și o oră disponibilă.":"Ora aleasă: "+time(slot)):"Verifică datele înainte de confirmare."}</p><div className="bookingfoot"><div><b key={price} className="price-change">{price} lei</b><small>{duration} min</small></div>{step>1&&<button onClick={()=>{setDirection(-1);setStep(step-1);setError('')}}>Înapoi</button>}<button className="primary" disabled={busy||!ids.length||(step===2&&(slot===null||loading))||(step===3&&(name.trim().length<2||!/^(\+40|0040|0)?7\d{8}$/.test(phone.replace(/[ .-]/g,''))))} onClick={()=>{if(step<3){setDirection(1);setStep(step+1)}else submit()}}>{busy?'Se confirmă…':step===3?'Confirmă programarea':'Continuă'}</button></div></>}</div>}</dialog></MotionConfig>}

