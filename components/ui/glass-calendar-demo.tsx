'use client';
import {useState} from 'react';
import {GlassCalendar} from './glass-calendar';
export default function GlassCalendarDemo(){const [date,setDate]=useState<Date>();return <div className="glass-demo"><GlassCalendar selectedDate={date} onDateSelect={setDate}/></div>}
