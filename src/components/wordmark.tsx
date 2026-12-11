"use client"

import { useField } from "@/lib/copy"
import { cn } from "@/lib/utils"

const sizes = {
  hero: "text-[clamp(3.7rem,16vw,6.25rem)]",
  lg: "text-[clamp(2.65rem,8vw,4.5rem)]",
  md: "text-[clamp(2.35rem,6vw,3.25rem)]",
  sm: "text-4xl",
}

export function Wordmark({
  size = "lg",
  hideSub = false,
  className,
}: {
  size?: keyof typeof sizes
  hideSub?: boolean
  className?: string
}) {
  const name = useField("wordmark:name", "Fasheek")
  const sub = useField("wordmark:sub", "Magazine")
  return (
    <span className={cn("inline-flex max-w-full flex-col items-center leading-none", className)}>
      <span
        className={cn(
          "max-w-full font-script leading-[0.78] text-pink lowercase",
          size === "hero" && "[text-shadow:0.03em_0.045em_0_rgba(160,0,72,0.28)]",
          sizes[size],
        )}
      >
        {name}
      </span>
      {hideSub ? null : (
        <span className="mt-1 text-[10px] font-bold tracking-[0.46em] text-ink uppercase sm:text-[11px]">
          {sub}
        </span>
      )}
    </span>
  )
}
