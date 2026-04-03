"use client"

import { useEffect, useRef, useState } from "react"

interface CountdownTimerProps {
  totalSeconds: number
  onExpire?: () => void
  className?: string
  compact?: boolean
}

export default function CountdownTimer({ totalSeconds, onExpire, className = "", compact = false }: CountdownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const onExpireRef = useRef(onExpire)
  const hasExpiredRef = useRef(false)

  onExpireRef.current = onExpire

  useEffect(() => {
    if (secondsLeft <= 0) return

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!)
          if (!hasExpiredRef.current) {
            hasExpiredRef.current = true
            onExpireRef.current?.()
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current!)
  }, [])

  const pct = (secondsLeft / totalSeconds) * 100
  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  const color = pct > 50 ? "#22c55e" : pct > 25 ? "#f59e0b" : "#ef4444"
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (pct / 100) * circumference
  const isUrgent = pct <= 25 && secondsLeft > 0
  const sizeClass = compact ? "h-10 w-10" : "h-14 w-14"
  const viewBox = compact ? "0 0 48 48" : "0 0 60 60"
  const compactRadius = compact ? 18 : radius
  const compactCircumference = 2 * Math.PI * compactRadius
  const compactDashoffset = compactCircumference - (pct / 100) * compactCircumference

  return (
    <div className={`flex items-center ${className}`.trim()}>
      <div className={`relative ${sizeClass} ${isUrgent ? "animate-pulse" : ""}`.trim()}>
        <svg className={`${sizeClass} -rotate-90`} viewBox={viewBox}>
          <circle
            cx={compact ? "24" : "30"}
            cy={compact ? "24" : "30"}
            r={compactRadius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="4"
          />
          <circle
            cx={compact ? "24" : "30"}
            cy={compact ? "24" : "30"}
            r={compactRadius}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={compactCircumference}
            strokeDashoffset={compactDashoffset}
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`${compact ? "text-[10px]" : "text-xs"} font-black tabular-nums`} style={{ color }}>
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  )
}
