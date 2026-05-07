'use client'

import { useEffect, useRef, useState } from 'react'
import { Clock } from 'lucide-react'

interface CreditCosts {
  easy: number
  medium: number
  hard: number
}

interface Props {
  gameCredits: number
  creditCosts: CreditCosts
  initialFreeGames: number
  isLoggedIn: boolean
  isPremium: boolean
}

const RADIUS = 36
const CIRCUMFERENCE = 2 * Math.PI * RADIUS // ≈ 226

function getMidnightSeconds() {
  const now = new Date()
  const midnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000))
}

function formatCountdown(s: number) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export default function TrialProgressDots({ gameCredits, creditCosts, initialFreeGames, isLoggedIn, isPremium }: Props) {
  if (isPremium) return null

  const arcRef = useRef<SVGCircleElement>(null)
  const [seconds, setSeconds] = useState(0)

  const total = Math.max(initialFreeGames, 1)
  const used = Math.max(0, total - gameCredits)
  const usedFraction = Math.min(1, used / total)
  const offset = CIRCUMFERENCE * (1 - usedFraction)

  // Pick ring colour based on remaining credits
  const canPlayEasy   = gameCredits >= creditCosts.easy
  const canPlayHard   = gameCredits >= creditCosts.hard

  const ringColor =
    !canPlayEasy   ? '#ef4444'  // red-500
    : !canPlayHard ? '#f59e0b'  // amber-500
    :                '#8b5cf6'  // violet-500

  const titleText =
    gameCredits === 0          ? 'No credits left'
    : gameCredits <= 2         ? 'Almost out of credits'
    :                            `${gameCredits} credits remaining`

  // Animate arc on mount / credit change
  useEffect(() => {
    const id = setTimeout(() => {
      if (arcRef.current) {
        arcRef.current.style.strokeDashoffset = String(offset)
      }
    }, 80)
    return () => clearTimeout(id)
  }, [offset])

  // Midnight countdown
  useEffect(() => {
    setSeconds(getMidnightSeconds())
    const id = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [])

  const difficulties = [
    { label: 'Easy',   cost: creditCosts.easy,   bg: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' },
    { label: 'Medium', cost: creditCosts.medium, bg: 'bg-violet-500/10 border-violet-500/25 text-violet-400' },
    { label: 'Hard',   cost: creditCosts.hard,   bg: 'bg-orange-500/10 border-orange-500/25 text-orange-400' },
  ]

  return (
    <div className="w-full max-w-sm mx-auto rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm px-5 py-4">
      <div className="flex items-center gap-5">

        {/* ── Circular ring ── */}
        <svg width="88" height="88" viewBox="0 0 88 88" className="flex-shrink-0">
          {/* Track */}
          <circle
            cx="44" cy="44" r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />
          {/* Coloured arc */}
          <circle
            ref={arcRef}
            cx="44" cy="44" r={RADIUS}
            fill="none"
            stroke={ringColor}
            strokeWidth="8"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE}   // starts at 0, animates to offset
            strokeLinecap="round"
            transform="rotate(-90 44 44)"
            style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.4s ease' }}
          />
          {/* Centre number */}
          <text
            x="44" y="42"
            textAnchor="middle"
            fontSize="22"
            fontWeight="600"
            fill={ringColor}
          >
            {gameCredits}
          </text>
          {/* Centre sub-label */}
          <text
            x="44" y="56"
            textAnchor="middle"
            fontSize="10"
            fill="rgba(255,255,255,0.3)"
          >
            / {total}
          </text>
        </svg>

        {/* ── Info ── */}
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-white leading-snug">{titleText}</p>

          <div className="flex items-center gap-1 mt-1 text-[12px] text-white/40">
            <Clock className="h-3 w-3 flex-shrink-0" />
            <span>Resets in <span className="text-white/60">{formatCountdown(seconds)}</span></span>
          </div>

          {/* Difficulty pills */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {difficulties.map(d => (
              <span
                key={d.label}
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${d.bg}`}
              >
                {d.label} · {d.cost} {d.cost === 1 ? 'Credit' : 'Credits'}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Guest nudge */}
      {!isLoggedIn && canPlayEasy && (
        <p className="mt-3 pt-3 border-t border-white/5 text-center text-[11px] text-white/30">
          Sign up → get <span className="text-violet-300 font-semibold">3 free Credits</span> + 1.5× joule bonus
        </p>
      )}
    </div>
  )
}
