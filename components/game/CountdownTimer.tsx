"use client"

import { useEffect, useRef, useState } from "react"

interface CountdownTimerProps {
  totalSeconds: number
  onExpire?: () => void
  className?: string
}

export default function CountdownTimer({ totalSeconds, onExpire, className = "" }: CountdownTimerProps) {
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

  return (
    <div className={`flex items-center ${className}`.trim()}>
      <div className={`relative h-14 w-14 ${isUrgent ? "animate-pulse" : ""}`.trim()}>
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60">
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="4"
          />
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-black tabular-nums" style={{ color }}>
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  )
}
