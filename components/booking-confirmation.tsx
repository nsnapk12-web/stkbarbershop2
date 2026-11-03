"use client"

import { useEffect, useRef } from "react"
import { CircleCheck, UserRound } from "lucide-react"
import JsBarcode from "jsbarcode"

interface BookingConfirmationProps {
  code: string
  name: string
  date: string
  time: string
  duration: number
  price: number
  services: string[]
  onClose: () => void
}

export function BookingConfirmation({
  code, name, date, time, duration, price, services, onClose,
}: BookingConfirmationProps) {
  const barcodeRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!barcodeRef.current) return
    JsBarcode(barcodeRef.current, code, {
      format: "CODE128",
      displayValue: false,
      lineColor: "#e7edff",
      background: "transparent",
      width: 2,
      height: 48,
      margin: 10,
    })
  }, [code])

  const dateLabel = new Intl.DateTimeFormat("ro-RO", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"))

  return (
    <div className="ticket-confirmation">
      <article className="appointment-ticket" aria-labelledby="confirmation-heading">
        <div className="ticket-top">
          <div className="ticket-check" aria-hidden="true"><CircleCheck size={32} strokeWidth={1.6} /></div>
          <h2 id="confirmation-heading">Ești programat!</h2>
          <p>Locul tău la STK este rezervat.</p>
          <div className="ticket-rule" />
          <dl className="ticket-facts">
            <div><dt>Cod programare</dt><dd className="ticket-code">{code}</dd></div>
            <div className="ticket-price"><dt>Total servicii</dt><dd>{price} lei</dd></div>
            <div className="ticket-date"><dt>Data și ora</dt><dd>{dateLabel} · {time}</dd><small>{duration} de minute</small></div>
          </dl>
          <div className="ticket-client">
            <UserRound size={21} aria-hidden="true" />
            <div><small>Programare pentru</small><strong>{name}</strong></div>
          </div>
          <div className="ticket-services">
            <span>Serviciile tale</span>
            <ul>{services.map(service => <li key={service}>{service}</li>)}</ul>
          </div>
        </div>
        <div className="ticket-tear" aria-hidden="true" />
        <div className="ticket-stub">
          <svg ref={barcodeRef} role="img" aria-label={`Cod de bare pentru programarea ${code}`} />
          <p>{code}</p>
        </div>
      </article>
      <button className="primary ticket-done" onClick={onClose}>Gata</button>
      <p className="ticket-help">Ai nevoie de o modificare? <a href="tel:+40770481246">Sună la 0770 481 246</a></p>
    </div>
  )
}
