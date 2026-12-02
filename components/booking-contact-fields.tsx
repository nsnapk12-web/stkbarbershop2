"use client"

import { useState } from "react"

interface ContactFieldsProps {
  name: string
  phone: string
  onNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
}

export function BookingContactFields({ name, phone, onNameChange, onPhoneChange }: ContactFieldsProps) {
  const [touched, setTouched] = useState({ name: false, phone: false })
  const nameError = touched.name && name.trim().length < 2
  const phoneError = touched.phone && !/^(\+40|0040|0)?7\d{8}$/.test(phone.replace(/[ .-]/g, ""))

  return (
    <div className="contact-fields">
      <label htmlFor="booking-name">Numele tău</label>
      <input id="booking-name" autoComplete="name" value={name} maxLength={100}
        onChange={event => onNameChange(event.target.value)}
        onBlur={() => setTouched(previous => ({ ...previous, name: true }))}
        aria-invalid={nameError} aria-describedby={nameError ? "booking-name-error" : undefined}
        placeholder="Nume și prenume" />
      {nameError && <p id="booking-name-error" className="field-error" role="alert">Scrie numele tău, folosind cel puțin două caractere.</p>}

      <label htmlFor="booking-phone">Număr de telefon</label>
      <input id="booking-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone}
        onChange={event => onPhoneChange(event.target.value)}
        onBlur={() => setTouched(previous => ({ ...previous, phone: true }))}
        aria-invalid={phoneError} aria-describedby={phoneError ? "booking-phone-error" : "booking-phone-hint"}
        placeholder="07xx xxx xxx" />
      {phoneError
        ? <p id="booking-phone-error" className="field-error" role="alert">Introdu un număr de mobil valid, de exemplu 0770 481 246.</p>
        : <p id="booking-phone-hint" className="field-hint">Folosim numărul pentru gestionarea programării.</p>}
    </div>
  )
}
