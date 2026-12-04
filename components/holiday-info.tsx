import { ChevronDown } from 'lucide-react';
import { bookingPrice } from '../lib/holiday';
import { SERVICES } from '../lib/shop';

const rows = [
  ['skinfade', 'Tuns'],
  ['zero', 'Tuns Zero'],
  ['theboss', 'Tuns + barbă'],
];

export function HolidayInfo() {
  return <details className="holiday-info">
    <summary>

      <span>Program și tarife de sărbători</span>
      <ChevronDown className="holiday-chevron" size={17} aria-hidden="true" />
    </summary>
    <div className="holiday-body"><p className="holiday-period">23 decembrie 2026 – 5 ianuarie 2027</p>
      <table>
        <caption>23–24 și 28–30 decembrie</caption>
        <thead><tr><th scope="col">Serviciu</th><th scope="col">Până la 23:00</th><th scope="col">De la 23:00</th></tr></thead>
        <tbody>{rows.map(([id, label]) => {
          const service = SERVICES.find(item => item.id === id)!;
          return <tr key={id}><th scope="row">{label}</th>{[540, 1380].map(start =>
            <td key={start}>{bookingPrice([service], '2026-12-23', start)} <small>lei</small></td>)}</tr>;
        })}</tbody>
      </table>
      <p><b>27 decembrie</b> · Tarife obișnuite la serviciile individuale până la 23:00. Pachetul The Boss este 120 lei; de la 23:00 se aplică tarifele de noapte.</p>
      <dl>
        <div><dt>Program</dt><dd>09:00–01:00 · Pe 24 și 30 decembrie, până la 00:00. Ultimele programări încep înainte de miezul nopții.</dd></div>
        <div><dt>Închis</dt><dd>25–26 decembrie și 31 decembrie – 5 ianuarie inclusiv.</dd></div>
      </dl>
    </div>
  </details>;
}
