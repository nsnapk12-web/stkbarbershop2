"use client"

import { useId, type ComponentProps } from "react"
import { cn } from "@/lib/utils"

export function LiquidButton({ children, className, ...props }: ComponentProps<"button">) {
  const filterId = useId().replace(/[^\w-]/g, "")
  return (
    <button type="button" className={cn("liquid-button", className)} {...props}>
      <svg className="liquid-filter" aria-hidden="true" width="0" height="0">
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="1" seed="1" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
          <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="24" xChannelSelector="R" yChannelSelector="B" />
        </filter>
      </svg>
      <span className="liquid-refraction" aria-hidden="true" style={{ backdropFilter: `url("#${filterId}")` }} />
      <span className="liquid-label">{children}</span>
    </button>
  )
}
