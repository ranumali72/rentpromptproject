'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Lock, Zap, Star, Check, X, Wallet, CreditCard, Crown, TrendingUp } from 'lucide-react'
import { emitGameEvent } from '@/lib/gameAnalytics'

// Visual style assigned by position — index 0 = green, 1 = violet (highlight), 2 = amber
const PLAN_STYLES = [
  { icon: <Zap className="h-4 w-4" />, gradient: 'from-emerald-600 to-teal-600', border: 'border-emerald-500/30', highlightBg: '' },
  { icon: <Star className="h-4 w-4" />, gradient: 'from-violet-600 to-purple-600', border: 'border-violet-500/50', highlightBg: 'bg-violet-500/5' },
  { icon: <Crown className="h-4 w-4" />, gradient: 'from-amber-500 to-orange-500', border: 'border-amber-500/30', highlightBg: '' },
]

export interface DynamicPlan {
  planId: string
  label: string
  priceINR: number
  jouleCost: number
  plays: number
  maxEarnings: number
  period: string
  badge?: string
}

interface Props {
  isVisible: boolean
  peakScore: number
  playsUsed: number
  isLoggedIn: boolean
  userId?: string | null
  guestToken?: string | null
  coinBalance?: number
  guestCoinsEarned?: number
  plans?: DynamicPlan[]
  onClose: () => void
  onLeave: () => void
  onSignup: () => void
  onSignin: () => void
  onPlanSelect: (planId: string, method: 'razorpay' | 'wallet') => void
}

function getMidnightCountdown() {
  const now = new Date()
  const midnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))
  const diff = midnight.getTime() - now.getTime()
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  const s = Math.floor((diff % 60000) / 1000)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function GamePaywallModal({
  isVisible, peakScore, isLoggedIn, userId, guestToken, coinBalance = 0, guestCoinsEarned = 0,
  plans = [],
  onClose, onLeave, onSignup, onSignin, onPlanSelect,
}: Props) {
  // Stable SSR placeholders — real values injected in useEffect to prevent hydration mismatch
  const [countdown, setCountdown] = useState('--:--:--')
  const [proCount, setProCount] = useState<number | null>(null)
  const [selecting, setSelecting] = useState<string | null>(null)
  const [payMethod, setPayMethod] = useState<Record<string, 'razorpay' | 'wallet'>>({})
  const [isLocalhost, setIsLocalhost] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setCountdown(getMidnightCountdown())
    setProCount(Math.floor(Math.random() * (120 - 40 + 1)) + 40)
    setIsLocalhost(window.location.hostname === 'localhost')
    setMounted(true)
    const id = setInterval(() => setCountdown(getMidnightCountdown()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (isVisible && isLoggedIn) {
      emitGameEvent('PLAN_CARD_VIEWED', { userId, guestToken })
    }
  }, [isVisible, isLoggedIn, userId, guestToken])

  const getMethod = (planId: string) => payMethod[planId] || 'razorpay'

  const handleBuy = (planId: string) => {
    if (selecting) return
    const method = getMethod(planId)
    setSelecting(planId)
    emitGameEvent('PLAN_SELECTED', { userId, guestToken, planId, method })
    onPlanSelect(planId, method)
    setTimeout(() => setSelecting(null), 3000)
  }

  const toggleMethod = (planId: string, method: 'razorpay' | 'wallet') => {
    setPayMethod(prev => ({ ...prev, [planId]: method }))
  }

  if (!mounted) return null

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center px-4 bg-black/90 backdrop-blur-md overflow-y-auto py-6 transition-all duration-300"
      style={{
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        visibility: isVisible ? 'visible' : 'hidden',
      }}
      aria-hidden={!isVisible}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl border border-violet-500/30 bg-gradient-to-b from-[#0e0720] to-[#07020f] p-5 shadow-[0_0_80px_rgba(139,92,246,0.2)] transition-transform duration-300"
        style={{ transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(16px)' }}
      >
        {/* Header glow */}
        <div className="absolute -top-px left-1/2 -translate-x-1/2 h-px w-2/3 bg-gradient-to-r from-transparent via-violet-500 to-transparent" />

        {/* X close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-gray-500 hover:text-white hover:bg-white/10 transition-all"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-3 pr-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/10 flex-shrink-0">
            <Lock className="h-5 w-5 text-violet-300" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">Keep playing — unlock more rounds</h2>
            <p className="text-xs text-gray-400">
              {peakScore > 0 ? `Best score this session: ${peakScore}%  · ` : ''}
              Free plays used for today
            </p>
          </div>
        </div>

        {/* Countdown + social proof */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center">
            <p className="text-[9px] uppercase tracking-widest text-gray-400">Leaderboard closes in</p>
            <p className="font-mono text-xl font-black text-white">{countdown}</p>
          </div>
          <div className="flex-1 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-center">
            <p className="text-[9px] uppercase tracking-widest text-emerald-400">Playing right now</p>
            <p className="font-mono text-xl font-black text-emerald-300">{proCount ?? '...'}</p>
          </div>
        </div>

        {/* ── CTAs ─────────────────────────────────────────── */}
        {!isLoggedIn ? (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-center mb-1">
              <p className="text-sm font-bold text-emerald-300 mb-1">🎁 Sign up free — get 3 plays/day + 1.5× joule bonus</p>
              <p className="text-xs text-gray-400">
                {peakScore > 0 ? (
                  <>
                    You've earned <strong className="text-emerald-400">{guestCoinsEarned} Joules</strong> so far! 
                    <br />
                    Sign up now to claim them to your account.
                  </>
                ) : (
                  "Your session score is waiting for you. Create an account to save it."
                )}
              </p>
            </div>
            <button
              onClick={onSignup}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-3.5 font-bold text-white shadow-lg shadow-violet-500/20 hover:opacity-90 active:scale-[0.98] transition-all"
            >
              <Sparkles className="h-4 w-4" />
              Create free account
            </button>
            <button
              onClick={onSignin}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 active:scale-[0.98] transition-all"
            >
              Already have an account? Sign in
            </button>
          </div>
        ) : (
          <>
            {/* Wallet balance pill */}
            {coinBalance > 0 && (
              <div className="mb-3 flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs">
                <div className="flex items-center gap-1.5 text-amber-300">
                  <Wallet className="h-3.5 w-3.5" />
                  <span className="font-bold">Your Joules wallet:</span>
                  <span className="font-black text-sm">{coinBalance.toLocaleString()} J</span>
                </div>
                <span className="text-amber-400/70">Use to pay below ↓</span>
              </div>
            )}

            {/* Max earnings banner */}
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
              <TrendingUp className="h-3.5 w-3.5 flex-shrink-0 text-violet-400" />
              <span>Each plan gives you <strong>play credits</strong> that never expire. Earn joules on every round.</span>
            </div>

            {/* Plan cards — rendered from API config, styles assigned by index */}
            <div className={`grid gap-2 mb-3 ${plans.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {plans.map((plan: DynamicPlan, index: number) => {
                const style = PLAN_STYLES[index % PLAN_STYLES.length]
                const method = getMethod(plan.planId)
                const canPayWallet = coinBalance >= plan.jouleCost
                const isSelecting = selecting === plan.planId
                const isHighlight = index === 1 && plans.length >= 2

                return (
                  <div
                    key={plan.planId}
                    className={`relative flex flex-col rounded-2xl border p-3 transition-all ${style.border} ${style.highlightBg}
                      ${isHighlight ? 'ring-1 ring-violet-500/40' : ''}
                      ${isSelecting ? 'opacity-60' : ''}
                      ${selecting && !isSelecting ? 'opacity-40' : ''}
                    `}
                  >
                    {plan.badge && (
                      <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white
                        ${isHighlight ? 'bg-violet-600' : index === 2 ? 'bg-amber-500' : 'bg-emerald-600'}
                      `}>
                        {plan.badge}
                      </span>
                    )}

                    <div className={`mb-2 w-6 h-6 flex items-center justify-center rounded-full bg-gradient-to-br ${style.gradient} text-white`}>
                      {style.icon}
                    </div>
                    <p className="text-[11px] font-bold text-white mb-1">{plan.label}</p>
                    <p className="text-base font-black text-white leading-none">₹{plan.priceINR}</p>
                    <p className="text-[10px] text-gray-400 mb-2">{plan.period}</p>

                    <div className="mb-2 space-y-1">
                      <div className="flex items-center gap-1 text-[10px] text-violet-300">
                        <Check className="h-2.5 w-2.5 text-emerald-400" />
                        {plan.plays.toLocaleString()} plays
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-amber-300">
                        <TrendingUp className="h-2.5 w-2.5" />
                        Earn up to {plan.maxEarnings.toLocaleString()} J
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-gray-400">
                        <Check className="h-2.5 w-2.5 text-emerald-400" />
                        Never expire
                      </div>
                    </div>

                    {canPayWallet && (
                      <div className="flex rounded-lg border border-white/10 overflow-hidden mb-2 text-[9px]">
                        <button
                          onClick={() => toggleMethod(plan.planId, 'razorpay')}
                          className={`flex-1 py-1 flex items-center justify-center gap-0.5 transition-colors ${method === 'razorpay' ? 'bg-white/15 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                          <CreditCard className="h-2.5 w-2.5" />₹
                        </button>
                        <button
                          onClick={() => toggleMethod(plan.planId, 'wallet')}
                          className={`flex-1 py-1 flex items-center justify-center gap-0.5 transition-colors ${method === 'wallet' ? 'bg-amber-500/20 text-amber-300' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                          <Wallet className="h-2.5 w-2.5" />{plan.jouleCost}J
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() => handleBuy(plan.planId)}
                      disabled={!!selecting}
                      className={`mt-auto w-full rounded-xl bg-gradient-to-r ${style.gradient} py-2 text-center text-[10px] font-bold text-white hover:opacity-90 active:scale-[0.97] transition-all disabled:opacity-50`}
                    >
                      {isSelecting ? 'Processing…' : method === 'wallet' ? `Pay ${plan.jouleCost} J` : 'Buy Now'}
                    </button>
                  </div>
                )
              })}
            </div>

            <p className="text-center text-[10px] text-gray-500 mb-2">
              All plans: plays are added instantly & never expire · Earn joules on every round
            </p>
          </>
        )}

        {/* Footer */}
        <button
          onClick={onLeave}
          className="mt-1 w-full text-center text-[11px] text-gray-600 hover:text-gray-300 transition-colors"
        >
          Leave without saving progress
        </button>

        {isLocalhost && (
          <button
            onClick={() => {
              // Clear current state and force a new random identity
              const newToken = 'dev-' + Math.random().toString(36).slice(2, 11);
              localStorage.setItem('rp_guest_token', newToken);
              localStorage.removeItem('rp_trial_state');
              window.location.reload();
            }}
            className="mt-4 block w-full text-center text-[10px] font-mono text-red-500/50 hover:text-red-500 underline uppercase tracking-widest transition-colors"
          >
            [Dev Mode] Force New Identity & Reset
          </button>
        )}
      </div>
    </div>
  )
}
