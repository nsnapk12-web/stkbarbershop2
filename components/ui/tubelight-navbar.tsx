"use client"

import { LayoutGroup, motion, useReducedMotion } from "framer-motion"
import { CalendarDays, Scissors, UserRound } from "lucide-react"
import { useId } from "react"

const steps = [
  { label: "Servicii", Icon: Scissors },
  { label: "Ziua & ora", Icon: CalendarDays },
  { label: "Datele tale", Icon: UserRound },
]

export function BookingProgress({ step }: { step: number }) {
  const id = useId()
  const reducedMotion = useReducedMotion()
  return (
    <LayoutGroup id={id}>
      <ol className="booking-tubelight" aria-label="Pașii programării">
        {steps.map(({ label, Icon }, index) => (
          <li key={label} aria-current={step === index + 1 ? "step" : undefined}>
            {step === index + 1 && (
              <motion.span aria-hidden="true" className="booking-lamp" layoutId={reducedMotion ? undefined : "lamp"}
                initial={false} transition={{ type: "spring", stiffness: 300, damping: 30 }} />
            )}
            <Icon size={16} aria-hidden="true" />
            <span>{index + 1}. {label}</span>
          </li>
        ))}
      </ol>
    </LayoutGroup>
  )
}
