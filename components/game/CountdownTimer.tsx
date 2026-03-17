"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface CountdownTimerProps {
  totalSeconds: number
  onExpire?: () => void
}

export default function CountdownTimer({ totalSeconds, onExpire }: CountdownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const onExpireRef = useRef(onExpire)
  const hasExpiredRef = useRef(false)

  // Update ref to always use the latest callback closure (with updated userPrompt)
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
  }, []) // Empty dependency array means interval is setup only once on mount

  const pct = (secondsLeft / totalSeconds) * 100
  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60

  const color =
    pct > 50 ? "#22c55e" : pct > 25 ? "#f59e0b" : "#ef4444"

  const radius = 24
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (pct / 100) * circumference

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-14 h-14">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60">
          <circle
            cx="30" cy="30" r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="4"
          />
          <circle
            cx="30" cy="30" r={radius}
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
          <span
            className="text-xs font-black tabular-nums"
            style={{ color }}
          >
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {pct <= 25 && secondsLeft > 0 && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="text-sm font-bold text-red-400 animate-pulse"
          >
            ⚠️ Time running out!
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
