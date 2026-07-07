"use client"

import * as React from "react"

interface CountdownTimerProps {
  variant?: "default" | "white"
}

export function CountdownTimer({ variant = "default" }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = React.useState<{
    seconds: number
    minutes: number
    hours: number
    days: number
  } | null>(null)
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    setHydrated(true)

    const STORAGE_KEY = "io-flash-sale-target"
    const now = Date.now()
    const DURATION = 72 * 60 * 60 * 1000
    let target = 0
    try {
      const stored = Number(sessionStorage.getItem(STORAGE_KEY))
      if (stored && stored > now) {
        target = stored
      } else {
        target = now + DURATION
        sessionStorage.setItem(STORAGE_KEY, String(target))
      }
    } catch {
      target = now + DURATION
    }

    const tick = () => {
      const diff = Math.max(0, target - Date.now())
      setTimeLeft({
        seconds: Math.floor((diff % 60000) / 1000),
        minutes: Math.floor((diff % 3600000) / 60000),
        hours: Math.floor((diff % 86400000) / 3600000),
        days: Math.floor(diff / 86400000),
      })
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const isWhite = variant === "white"

  const boxClass = isWhite
    ? "bg-white text-slate-800"
    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"

  const boxPlaceholderClass = isWhite
    ? "bg-white text-slate-500"
    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"

  const labelClass = isWhite ? "text-white" : "text-slate-400"

  const pad = (n: number) => String(n).padStart(2, "0")

  const units = timeLeft
    ? [
        { value: timeLeft.seconds, label: "ثانیه" },
        { value: timeLeft.minutes, label: "دقیقه" },
        { value: timeLeft.hours, label: "ساعت" },
        { value: timeLeft.days, label: "روز" },
      ]
    : []

  if (!hydrated || timeLeft === null) {
    return (
      <div className="flex items-center justify-center gap-2 max-w-[760px]">
        {["روز", "ساعت", "دقیقه", "ثانیه"].map((label) => (
          <div key={label} className="flex flex-col items-center">
            <span className={`flex size-14 items-center justify-center rounded-full text-lg font-extrabold ${boxPlaceholderClass}`}>
              --
            </span>
            <span className={`mt-1 text-xs font-bold ${labelClass}`}>{label}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center gap-3 max-w-[760px]">
      {units.map((u) => (
        <div key={u.label} className="flex flex-col items-center">
          <span className={`flex size-14 items-center justify-center rounded-full text-lg font-extrabold ${boxClass}`}>
            {pad(u.value)}
          </span>
          <span className={`mt-1 text-xs font-bold ${labelClass}`}>{u.label}</span>
        </div>
      ))}
    </div>
  )
}
