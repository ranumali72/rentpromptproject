'use client'

import { useEffect, useState } from 'react'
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
  onGetMore?: () => void
}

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

export default function TrialProgressDots({ gameCredits, creditCosts, initialFreeGames, isLoggedIn, isPremium, onGetMore }: Props) {
  if (isPremium) return null

  const canPlayAny = gameCredits >= Math.min(creditCosts.easy, creditCosts.medium, creditCosts.hard)
  const canPlayHard = gameCredits >= creditCosts.hard
  const [seconds, setSeconds] = useState(0)

  // Segment count = gameCredits capped at 20; beyond 20 use a solid bar
  const MAX_SEGS = 20
  const useSegments = gameCredits <= MAX_SEGS
  const segCount = useSegments ? gameCredits : 0
  const barPct = !useSegments ? 100 : 0

  const [litSegments, setLitSegments] = useState(0)

  const segColor =
    !canPlayAny   ? 'bg-red-500'
    : !canPlayHard ? 'bg-amber-500'
    :                'bg-violet-500'

  const creditsColor =
    !canPlayAny   ? 'text-red-400'
    : !canPlayHard ? 'text-amber-400'
    :                'text-white'

  // Animate segments when credits change
  useEffect(() => {
    if (!useSegments) return
    setLitSegments(0)
    if (gameCredits === 0) return
    let i = 0
    const id = setInterval(() => { i++; setLitSegments(i); if (i >= gameCredits) clearInterval(id) }, 40)
    return () => clearInterval(id)
  }, [gameCredits, useSegments])

  useEffect(() => {
    setSeconds(getMidnightSeconds())
    const id = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col gap-2">

      {/* Row 1 — balance + timer + button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className={`text-xl font-bold leading-none ${creditsColor}`}>{gameCredits}</span>
          <span className="text-xs text-white/30">{gameCredits === 1 ? 'credit' : 'credits'} remaining</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[11px] text-white/35">
            <Clock className="h-3 w-3" />
            <span>{formatCountdown(seconds)}</span>
          </div>
          <button
            onClick={onGetMore}
            className="text-[11px] font-medium px-3 py-1 rounded-full bg-violet-600/80 hover:bg-violet-500 text-white transition-colors"
          >
            Get more ↗
          </button>
        </div>
      </div>

      {/* Row 2 — segmented bar (≤20 credits) or solid bar (>20 credits) */}
      {useSegments ? (
        <div className="flex gap-[3px]">
          {Array.from({ length: gameCredits }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < litSegments ? segColor : 'bg-white/10'}`}
            />
          ))}
          {gameCredits === 0 && (
            <div className="h-1.5 flex-1 rounded-full bg-white/10" />
          )}
        </div>
      ) : (
        <div className="h-1.5 w-full rounded-full overflow-hidden bg-white/10">
          <div className={`h-full rounded-full ${segColor} transition-all duration-700`} style={{ width: '100%' }} />
        </div>
      )}

      {/* Row 3 — tier pills */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-white">Uses:</span>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          Easy · {creditCosts.easy} Credit
        </span>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
          Medium · {creditCosts.medium} Credits
        </span>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20">
          Hard · {creditCosts.hard} Credits
        </span>
      </div>
    </div>
  )
}
