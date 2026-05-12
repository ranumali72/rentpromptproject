'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Lock, X, Wallet, CreditCard, TrendingUp, Check, Zap } from 'lucide-react'
import Image from 'next/image'
import { emitGameEvent } from '@/lib/gameAnalytics'

const PLAN_SUBTITLES = ['Best for beginners', 'Best value per credit', 'Maximum joules']

const INR_TO_USD = 83 // 1 USD ≈ 83 INR
function toUSD(inr: number): string {
  return (inr / INR_TO_USD).toFixed(2)
}

export interface DynamicPlan {
  planId: string
  label: string
  priceINR: number
  jouleCost: number
  credits: number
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
  playingNow?: number | null
  leaderboardCountdown?: string
  plans?: DynamicPlan[]
  onClose: () => void
  onLeave: () => void
  onSignup: () => void
  onSignin: () => void
  onPlanSelect: (planId: string, method: 'razorpay' | 'wallet') => void
}


export default function GamePaywallModal({
  isVisible, peakScore, isLoggedIn, userId, guestToken, coinBalance = 0, guestCoinsEarned = 0,
  playingNow = null,
  leaderboardCountdown,
  plans = [],
  onClose, onLeave, onSignup, onSignin, onPlanSelect,
}: Props) {
  const [selecting, setSelecting] = useState<string | null>(null)
  const [globalMethod, setGlobalMethod] = useState<'razorpay' | 'wallet'>('razorpay')
  const [isLocalhost, setIsLocalhost] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setIsLocalhost(window.location.hostname === 'localhost')
    setMounted(true)
  }, [])

  useEffect(() => {
    const body = document.body
    const html = document.documentElement
    if (isVisible) {
      body.style.overflow = 'hidden'
      html.style.overflow = 'hidden'
    } else {
      body.style.overflow = ''
      html.style.overflow = ''
    }
    return () => {
      body.style.overflow = ''
      html.style.overflow = ''
    }
  }, [isVisible])

  useEffect(() => {
    if (isVisible && isLoggedIn) {
      emitGameEvent('PLAN_CARD_VIEWED', { userId, guestToken })
    }
  }, [isVisible, isLoggedIn, userId, guestToken])

  const handleBuy = (planId: string) => {
    if (selecting) return
    setSelecting(planId)
    emitGameEvent('PLAN_SELECTED', { userId, guestToken, planId, method: globalMethod })
    onPlanSelect(planId, globalMethod)
    setTimeout(() => setSelecting(null), 3000)
  }

  if (!mounted) return null

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center px-4 bg-black/80 backdrop-blur-md overflow-y-auto py-6 transition-all duration-300"
      style={{
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        visibility: isVisible ? 'visible' : 'hidden',
      }}
      aria-hidden={!isVisible}
    >
      <div
        className={`relative w-full rounded-2xl border border-white/10 bg-[#0f1117] shadow-[0_0_50px_-12px_rgba(99,102,241,0.4)] transition-transform duration-300 max-h-[90vh] flex flex-col ${isLoggedIn ? 'max-w-2xl' : 'max-w-md'}`}
        style={{ transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(16px)' }}
      >
        {/* Ambient indigo glow */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-indigo-600/15 blur-[60px] rounded-full" />

        {/* Close — z-10 ensures it's above the ambient glow */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-full text-gray-500 hover:text-white hover:bg-white/10 transition-all"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header — fixed, not scrolled */}
        <div className="relative flex items-center gap-3 mb-0 pr-8 px-5 pt-5 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 flex-shrink-0">
            <Lock className="h-5 w-5 text-gray-300" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Keep playing — unlock more rounds</h2>
            <p className="text-xs text-gray-400">
              {peakScore > 0 ? `Best score: ${peakScore}%  · ` : ''}Free credits used for today
            </p>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-5 pb-5 scrollbar-hide">

        {/* Countdown + social proof */}
        <div className="relative mb-4 flex items-center gap-2">
          <div className="flex-1 rounded-lg border border-white/8 bg-white/4 px-2 py-1.5 text-center">
            <p className="text-[8px] uppercase tracking-widest text-gray-500">Leaderboard closes in</p>
            <p className="font-mono text-sm font-bold text-white leading-tight">{leaderboardCountdown ?? '--:--:--'}</p>
          </div>
          <div className="flex-1 rounded-lg border border-white/8 bg-white/4 px-2 py-1.5 text-center">
            <p className="text-[8px] uppercase tracking-widest text-gray-500">Playing right now</p>
            <p className="font-mono text-sm font-bold text-white leading-tight">{playingNow ?? '...'}</p>
          </div>
        </div>

        {/* ── Guest CTAs ── */}
        {!isLoggedIn ? (
          <div className="relative flex flex-col gap-3">
            {/* Incentive banner */}
            <div className="rounded-xl border border-indigo-500/40 bg-gradient-to-b from-indigo-950/60 to-violet-950/60 p-4 shadow-[0_0_30px_rgba(99,102,241,0.12)]">
              {guestCoinsEarned > 0 ? (
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-yellow-400/20 blur-lg rounded-full" />
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Joules"
                      width={36}
                      height={36}
                      className="relative drop-shadow-[0_0_10px_rgba(234,179,8,0.6)]"
                    />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">You've earned</p>
                    <p className="text-2xl font-black text-white leading-none">
                      {guestCoinsEarned} <span className="text-sm font-semibold text-gray-300">Joules</span>
                    </p>
                  </div>
                </div>
              ) : null}
              <div className="flex items-stretch gap-2 mb-3">
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/20 py-3 px-2 text-center">
                  <span className="text-2xl font-black text-white leading-none">3</span>
                  <span className="text-[10px] text-violet-200/80 mt-1 font-medium">Free Credits</span>
                </div>
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-yellow-400/30 bg-yellow-400/10 py-3 px-2 text-center">
                  <span className="text-2xl font-black text-yellow-400 leading-none">1.5×</span>
                  <span className="text-[10px] text-yellow-200/70 mt-1 font-medium">Joules earned</span>
                </div>
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-violet-400/20 bg-violet-500/10 py-3 px-2 text-center">
                  <Zap className="h-5 w-5 text-violet-400 mb-0.5" />
                  <span className="text-[10px] text-violet-200/70 mt-0.5 font-medium">Join Free</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 text-center">
                {guestCoinsEarned > 0
                  ? 'Your earned Joules are waiting — claim them in seconds.'
                  : 'Top players on the leaderboard all started with a free account.'}
              </p>
            </div>

            <button
              onClick={onSignup}
              className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] transition-all"
            >
              <Sparkles className="h-4 w-4" />
              Create free account
            </button>
            <button
              onClick={onSignin}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/4 px-5 py-3 text-sm font-medium text-gray-300 hover:bg-white/8 hover:text-white active:scale-[0.98] transition-all"
            >
              Already have an account? Sign in
            </button>
          </div>

        ) : (
          <div className="relative">

            {/* ── Wallet card + global payment toggle ── */}
            <div className="mb-4 rounded-xl border border-white/10 bg-white/4 overflow-hidden">
              {/* Wallet balance row */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="absolute inset-0 bg-yellow-400/20 blur-md rounded-full" />
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Joules"
                      width={28}
                      height={28}
                      className="relative drop-shadow-[0_0_8px_rgba(234,179,8,0.6)]"
                    />
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-widest text-gray-500 font-medium">Your Joules</p>
                    <p className="text-base font-black text-white leading-tight mt-0.5">{coinBalance.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="h-3 w-3 text-gray-500" />
                  <span className="text-[10px] text-gray-500">Earn on every round</span>
                </div>
              </div>

              {/* Global payment method toggle */}
              <div className="flex">
                <button
                  onClick={() => setGlobalMethod('razorpay')}
                  className={`flex flex-1 items-center justify-center gap-2 py-3 text-xs font-semibold transition-all
                    ${globalMethod === 'razorpay'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  Pay in $
                </button>
                <div className="w-px bg-white/8" />
                <button
                  onClick={() => setGlobalMethod('wallet')}
                  disabled={coinBalance <= 0}
                  className={`flex flex-1 items-center justify-center gap-2 py-3 text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed
                    ${globalMethod === 'wallet'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <Wallet className="h-3.5 w-3.5" />
                  Pay with Joules
                </button>
              </div>
            </div>

            {/* Plan cards */}
            <div
              className={`grid gap-3 mb-3 ${plans.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}
              // 4 plans: grid-cols-3 puts 3 on row 1, 1 on row 2 (centred via justify-items)
              style={{ paddingTop: plans.some(p => p.badge) ? '14px' : '0' }}
            >
              {plans.map((plan: DynamicPlan, index: number) => {
                const canPayWallet = coinBalance >= plan.jouleCost
                const isSelecting = selecting === plan.planId
                const isHighlight = index === 1 && plans.length >= 2
                const subtitle = PLAN_SUBTITLES[index] || plan.period
                const usingWallet = globalMethod === 'wallet' && canPayWallet

                return (
                  <div
                    key={plan.planId}
                    className={`relative flex flex-col rounded-xl transition-all duration-200 cursor-pointer group
                      ${isHighlight
                        ? 'border border-indigo-500/40 bg-indigo-950/30 shadow-[0_0_20px_rgba(99,102,241,0.15)] hover:border-indigo-400/70 hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] hover:-translate-y-0.5'
                        : 'border border-white/8 bg-white/3 hover:border-white/20 hover:bg-white/6 hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
                      }
                      ${isSelecting ? 'opacity-60 scale-[0.98]' : ''}
                      ${selecting && !isSelecting ? 'opacity-40' : ''}
                    `}
                  >
                    {/* Badge */}
                    {plan.badge && (
                      <div className="absolute -top-3.5 inset-x-0 flex justify-center">
                        <span className="whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white leading-4">
                          {plan.badge}
                        </span>
                      </div>
                    )}

                    <div className="p-3.5 flex flex-col flex-1">
                      {/* Name + icon */}
                      <div className="flex items-start justify-between mb-2.5">
                        <div>
                          <p className="text-sm font-bold text-white leading-tight">{plan.label}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{subtitle}</p>
                        </div>
                        <div className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/10 bg-white/5 flex-shrink-0">
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="J"
                            width={16}
                            height={16}
                          />
                        </div>
                      </div>

                      {/* Price — switches between $ and J based on global toggle */}
                      <div className="flex items-start gap-0.5 mb-0.5">
                        {usingWallet ? (
                          <>
                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={18} height={18} className="mt-1 drop-shadow-[0_0_6px_rgba(234,179,8,0.5)]" />
                            <span className="text-4xl font-black text-white leading-none ml-0.5">{plan.jouleCost.toLocaleString()}</span>
                          </>
                        ) : (
                          <>
                            <span className="text-sm font-bold text-white mt-1">$</span>
                            <span className="text-4xl font-black text-white leading-none">{toUSD(plan.priceINR)}</span>
                          </>
                        )}
                      </div>
                      {!usingWallet && (
                        <p className="text-[10px] text-gray-500 mb-2.5">
                          one-time <span className="text-gray-600">/ ₹{plan.priceINR}</span>
                        </p>
                      )}
                      {usingWallet && <p className="text-[10px] text-gray-500 mb-2.5">one-time</p>}

                      <div className="h-px bg-white/6 mb-2.5" />

                      {/* Features */}
                      <div className="space-y-1.5 flex-1 mb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                            <Check className="h-3 w-3 flex-shrink-0 text-indigo-400" />Credits
                          </div>
                          <span className="text-[11px] font-bold text-white">{plan.credits.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                            <Check className="h-3 w-3 flex-shrink-0 text-indigo-400" />Earn
                          </div>
                          <span className="flex items-center gap-1 text-[11px] font-bold text-white">
                            up to {plan.maxEarnings.toLocaleString()}
                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={11} height={11} className="inline-block" />
                            Joules
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                            <Check className="h-3 w-3 flex-shrink-0 text-indigo-400" />Credits expire
                          </div>
                          <span className="text-[11px] font-bold text-white">Never</span>
                        </div>
                      </div>

                      {/* Buy button */}
                      <button
                        onClick={() => handleBuy(plan.planId)}
                        disabled={!!selecting || (globalMethod === 'wallet' && !canPayWallet)}
                        className={`w-full rounded-xl py-2.5 text-center text-xs font-bold text-white active:scale-[0.97] transition-all disabled:opacity-40 disabled:cursor-not-allowed
                          ${isHighlight
                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                            : 'bg-white/8 hover:bg-white/12'
                          }`}
                      >
                        {isSelecting
                          ? 'Processing…'
                          : globalMethod === 'wallet' && !canPayWallet
                          ? 'Insufficient Joules'
                          : 'Buy now'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <p className="text-center text-[10px] text-gray-600 mb-2">
              Credits added instantly · Never expire · Earn joules on every round
            </p>
          </div>
        )}

        {isLocalhost && (
          <button
            onClick={() => {
              const newToken = 'dev-' + Math.random().toString(36).slice(2, 11)
              localStorage.setItem('rp_guest_token', newToken)
              localStorage.removeItem('rp_trial_state')
              window.location.reload()
            }}
            className="mt-4 block w-full text-center text-[10px] font-mono text-gray-700 hover:text-gray-400 underline uppercase tracking-widest transition-colors"
          >
            [Dev] Force New Identity & Reset
          </button>
        )}

        {/* Close scrollable body */}
        </div>
      </div>
    </div>
  )
}
