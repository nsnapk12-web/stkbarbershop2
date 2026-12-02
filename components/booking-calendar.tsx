'use client';
import {openingHours} from '../lib/holiday';
import {useMemo} from 'react';
import {addDays,format} from 'date-fns';
import {GlassCalendar} from './ui/glass-calendar';
export default function BookingCalendar({value,onChange}:{value:string,onChange:(v:string)=>void}){const todayKey=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bucharest',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const today=useMemo(()=>new Date(todayKey+'T12:00:00'),[todayKey]);const selected=useMemo(()=>value?new Date(value+'T12:00:00'):undefined,[value]);return <GlassCalendar today={today} minDate={today} maxDate={addDays(today,60)} disabledDate={d=>!openingHours(format(d,'yyyy-MM-dd'))} selectedDate={selected} onDateSelect={d=>onChange(format(d,'yyyy-MM-dd'))}/>}
