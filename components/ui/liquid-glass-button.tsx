import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

export function LiquidButton({ className, ...props }: ComponentProps<"button">) {
  return <button type="button" className={cn("liquid-button", className)} {...props} />
}
