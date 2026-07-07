"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"

interface ProductCountdownProps {
  initialDurationMs?: number
  storageKey?: string
  className?: string
  compact?: boolean
}

export function ProductCountdown({
  initialDurationMs = 8 * 60 * 60 * 1000,
  storageKey = "flash-sale-countdown",
  className,
  compact = false,
}: ProductCountdownProps) {
  const [timeLeft, setTimeLeft] = React.useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
  } | null>(null)

  React.useEffect(() => {
    const getEndTime = () => {
      if (typeof window === "undefined") return Date.now() + initialDurationMs

      const stored = window.localStorage.getItem(storageKey)
      const parsed = stored ? Number(stored) : NaN

      if (!Number.isNaN(parsed) && parsed > Date.now()) {
        return parsed
      }

      const next = Date.now() + initialDurationMs
      window.localStorage.setItem(storageKey, String(next))
      return next
    }

    let endTime = getEndTime()

    const tick = () => {
      const diff = Math.max(0, endTime - Date.now())
      const days = Math.floor(diff / 86400000)
      const hours = Math.floor((diff % 86400000) / 3600000)
      const minutes = Math.floor((diff % 3600000) / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setTimeLeft({ days, hours, minutes, seconds })

      if (diff === 0) {
        endTime = Date.now() + initialDurationMs
        if (typeof window !== "undefined") {
          window.localStorage.setItem(storageKey, String(endTime))
        }
      }
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [initialDurationMs, storageKey])

  if (!timeLeft) return null

  const pad = (n: number) => String(n).padStart(2, "0")

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center justify-center gap-1 rounded-lg bg-[#E31E24]/10 px-2 py-1.5 text-xs font-bold",
          className,
        )}
      >
        <Icon name="Timer" size={14} className="text-[#E31E24]" />
        <span className="flex size-6 items-center justify-center rounded bg-[#E31E24] text-white">
          {pad(timeLeft.hours)}
        </span>
        <span className="text-[#E31E24]">:</span>
        <span className="flex size-6 items-center justify-center rounded bg-[#E31E24] text-white">
          {pad(timeLeft.minutes)}
        </span>
        <span className="text-[#E31E24]">:</span>
        <span className="flex size-6 items-center justify-center rounded bg-[#E31E24] text-white">
          {pad(timeLeft.seconds)}
        </span>
      </div>
    )
  }

  return (
    <div className={cn("flex items-center justify-center gap-1 text-[10px] font-bold text-white", className)}>
      {timeLeft.days > 0 && (
        <>
          <span className="flex size-6 items-center justify-center rounded bg-white/20 backdrop-blur-sm">
            {pad(timeLeft.days)}
          </span>
          <span>:</span>
        </>
      )}
      <span className="flex size-6 items-center justify-center rounded bg-white/20 backdrop-blur-sm">
        {pad(timeLeft.hours)}
      </span>
      <span>:</span>
      <span className="flex size-6 items-center justify-center rounded bg-white/20 backdrop-blur-sm">
        {pad(timeLeft.minutes)}
      </span>
      <span>:</span>
      <span className="flex size-6 items-center justify-center rounded bg-white/20 backdrop-blur-sm">
        {pad(timeLeft.seconds)}
      </span>
    </div>
  )
}
