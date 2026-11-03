"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"

const ease = [0.22, 1, 0.36, 1] as const

export function Reveal({
  children,
  className,
  hero = false,
  media = false,
}: {
  children: ReactNode
  className?: string
  hero?: boolean
  media?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [amount, setAmount] = useState(0.15)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => setAmount(element.offsetHeight > window.innerHeight ? 0 : 0.15)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener("resize", measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [])

  const start = media
    ? { opacity: 0, scale: 0.98 }
    : { opacity: 0, y: "var(--reveal-travel)" }
  const rest = { opacity: 1, y: 0, scale: 1 }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduced ? false : start}
      animate={hero || reduced ? rest : undefined}
      whileInView={hero || reduced ? undefined : rest}
      viewport={{ once: true, amount }}
      transition={{ type: "tween", duration: reduced ? 0 : hero ? 0.8 : 1, delay: reduced || hero ? 0 : 0.1, ease }}
    >
      {children}
    </motion.div>
  )
}
