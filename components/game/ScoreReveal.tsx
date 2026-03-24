"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"

import { Trophy, Flame, CheckCircle2, ThumbsUp, Smile, Dumbbell, XCircle } from "lucide-react"

interface ScoreRevealProps {
  score: number
  grade: string
  onComplete?: () => void
}

const GRADE_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  perfect: { label: "Perfect / Legendary", color: "text-yellow-300", bg: "from-yellow-500/20 to-amber-500/20", icon: <Trophy className="w-5 h-5 text-yellow-400" /> },
  expert: { label: "Expert", color: "text-orange-300", bg: "from-orange-500/20 to-red-500/20", icon: <Flame className="w-5 h-5 text-orange-400" /> },
  excellent: { label: "Excellent", color: "text-green-300", bg: "from-green-500/20 to-emerald-500/20", icon: <CheckCircle2 className="w-5 h-5 text-green-400" /> },
  good: { label: "Good", color: "text-blue-300", bg: "from-blue-500/20 to-cyan-500/20", icon: <ThumbsUp className="w-5 h-5 text-blue-400" /> },
  try_harder: { label: "Try Harder!", color: "text-slate-300", bg: "from-slate-500/20 to-gray-500/20", icon: <Smile className="w-5 h-5 text-gray-400" /> },
  keep_trying: { label: "Keep Trying", color: "text-purple-300", bg: "from-purple-500/20 to-violet-500/20", icon: <Dumbbell className="w-5 h-5 text-purple-400" /> },
  no_match: { label: "No Match", color: "text-red-300", bg: "from-red-500/20 to-pink-500/20", icon: <XCircle className="w-5 h-5 text-red-400" /> },
}

export default function ScoreReveal({ score, grade, onComplete }: ScoreRevealProps) {
  const [displayed, setDisplayed] = useState(0)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete
  const hasCompleted = useRef(false)
  const cfg = GRADE_CONFIG[grade] || GRADE_CONFIG.no_match

  useEffect(() => {
    const duration = 2000
    const steps = 60
    const increment = score / steps
    let current = 0
    const interval = setInterval(() => {
      current += increment
      if (current >= score) {
        current = score
        clearInterval(interval)
        if (!hasCompleted.current) {
          hasCompleted.current = true
          setTimeout(() => onCompleteRef.current?.(), 400)
        }
      }
      setDisplayed(Math.round(current))
    }, duration / steps)
    return () => clearInterval(interval)
  }, [score])

  const getScoreColor = () => {
    if (score >= 80) return "#fbbf24"
    if (score >= 60) return "#34d399"
    if (score >= 40) return "#60a5fa"
    return "#f87171"
  }

  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayed / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Circular score */}
      <div className="relative">
        <svg width="180" height="180" viewBox="0 0 180 180">
          <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
          <circle
            cx="90" cy="90" r={radius}
            fill="none"
            stroke={getScoreColor()}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 90 90)"
            style={{ transition: "stroke-dashoffset 0.05s linear", filter: `drop-shadow(0 0 8px ${getScoreColor()})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-5xl font-black tabular-nums"
            style={{ color: getScoreColor(), textShadow: `0 0 20px ${getScoreColor()}` }}
          >
            {displayed}%
          </span>
          <span className="text-xs text-[hsl(var(--muted-foreground))]">similarity</span>
        </div>
      </div>

      {/* Grade badge */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.5, type: "spring" }}
        className={`bg-gradient-to-r ${cfg.bg} border border-white/10 rounded-2xl px-6 py-3 text-center flex flex-col items-center`}
      >
        <div className="mb-1">{cfg.icon}</div>
        <div className={`text-lg font-black ${cfg.color}`}>{cfg.label}</div>
      </motion.div>
    </div>
  )
}
