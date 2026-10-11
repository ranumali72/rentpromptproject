'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'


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
  guestCoinsEarned?: number
  onGetMore?: () => void
  /** When set, shows one simple "X credits per level" line instead of the
   * Easy/Medium/Hard tier pills — for games with a single flat cost. */
  flatCreditCost?: number
}

export default function TrialProgressDots({ gameCredits, creditCosts, initialFreeGames, isLoggedIn, isPremium, guestCoinsEarned = 0, onGetMore, flatCreditCost }: Props) {
  if (isPremium) return null

  const canPlayAny = gameCredits >= Math.min(creditCosts.easy, creditCosts.medium, creditCosts.hard)
  const canPlayHard = gameCredits >= creditCosts.hard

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

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col gap-2">

      {/* Row 1 — balance + recharge button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className={`text-xl font-bold leading-none ${creditsColor}`}>{gameCredits}</span>
          {/* A signed-out visitor has no account balance — these are the guest
              trial plays. Calling them "credits remaining" read as though they
              already had a wallet, which is what made it confusing. */}
          <span className="text-xs text-white/30">
            {isLoggedIn
              ? `${gameCredits === 1 ? 'credit' : 'credits'} remaining`
              : `free ${gameCredits === 1 ? 'play' : 'plays'} left — no login needed`}
          </span>
        </div>
        <button
          onClick={onGetMore}
          className="text-[11px] font-medium px-3 py-1 rounded-full bg-violet-600/80 hover:bg-violet-500 text-white transition-colors"
        >
         Get Credits   ↗
        </button>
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

      {/* Row 3 — flat cost line, or Easy/Medium/Hard tier pills */}
      {typeof flatCreditCost === 'number' ? (
        <div className="flex items-center justify-center">
          <span className="text-[11px] px-3 py-1 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20">
            {flatCreditCost} {flatCreditCost === 1 ? 'credit' : 'credits'} per level
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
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
      )}

      {/* Guest wallet card */}
      {!isLoggedIn && guestCoinsEarned > 0 && (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-secondary p-4">
          {/* primary colour glow top-right */}
          <div className="pointer-events-none absolute -top-5 -right-5 h-20 w-20 rounded-full bg-primary/20 blur-2xl" />
          {/* shimmer line at top */}
          <div className="pointer-events-none absolute top-0 left-[15%] h-px w-[70%] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="flex items-center justify-between gap-3">
            {/* Left: icon + earned amount */}
            <div className="flex items-center gap-3">
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Joules"
                width={32}
                height={32}
                className="flex-shrink-0 drop-shadow-sm"
              />
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black leading-none text-foreground">
                    {guestCoinsEarned}
                  </span>
                  <span className="text-xs font-semibold text-white">
                    Joules earned
                  </span>
                </div>
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={onGetMore}
              className="flex-shrink-0 rounded-xl bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground transition-all hover:opacity-90 active:scale-95"
            >
              Claim →
            </button>
          </div>

          <p className="mt-2.5 text-[10px] text-muted-foreground">
            Sign up free — joules added instantly to your account
          </p>
        </div>
      )}
    </div>
  )
}
