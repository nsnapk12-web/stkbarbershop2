import { useState } from 'react';
import { Check } from 'lucide-react';
import { SERVICES, type Service } from '../lib/shop';
import { bookingPrice } from '../lib/holiday';
import { HolidayInfo } from './holiday-info';

const categories = [
  ['pachete', 'Pachete'], ['tunsori', 'Tunsori'], ['barba', 'Barbă'], ['extra', 'Extra'],
] as const;

interface Props {
  selectedIds: string[];
  date: string;
  start: number | null;
  onSelect: (service: Service) => void;
}

export function BookingServices({ selectedIds, date, start, onSelect }: Props) {
  const [category, setCategory] = useState<Service['category']>(
    () => SERVICES.find(service => service.id === selectedIds[0])?.category ?? 'pachete'
  );
  const packages = category === 'pachete';

  return <div className="booking-picker">
    <div className="picker-segments" role="group" aria-label="Categorii de servicii">
      {categories.map(([id, label]) => <button key={id} type="button"
        aria-pressed={category === id} aria-controls="booking-services-list"
        onClick={() => setCategory(id)}>{label}</button>)}
    </div>
    <div className="picker-content">
      <div key={category} id="booking-services-list" className={packages ? 'package-options' : 'service-options'}>
        {SERVICES.filter(service => service.category === category).map(service => {
          const selected = selectedIds.includes(service.id);
          return <button type="button" key={service.id} className="picker-option"
            aria-pressed={selected} onClick={() => onSelect(service)}>
            <strong className="picker-name">{service.name}</strong>
            <span className="picker-description">{packages ? service.contents : service.minutes + ' min'}</span>
            <span className="picker-cost">{bookingPrice([service], date, start)} lei
              {packages && <small> · {service.minutes} min</small>}
            </span>
            <span className="picker-mark" aria-hidden="true">{selected && <Check size={13}/>}</span>
          </button>;
        })}
      </div>
      <HolidayInfo/>
    </div>
  </div>;
}
