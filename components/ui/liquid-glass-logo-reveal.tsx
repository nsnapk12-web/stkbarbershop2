import type { ReactNode } from "react"

export function LiquidGlassLogoReveal({ children }: { children: ReactNode }) {
  return (
    <span className="logo-reveal">
      {children}
      <i className="logo-reveal-lens" aria-hidden="true" />
    </span>
  )
}
