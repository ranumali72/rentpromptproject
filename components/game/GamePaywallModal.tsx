'use client'

import { useState, useEffect, useRef } from 'react'
import { Sparkles, Lock, X, Wallet, CreditCard, TrendingUp, Check, Zap, ArrowLeft, Mail, Loader2 } from 'lucide-react'
import Image from 'next/image'
import { emitGameEvent } from '@/lib/gameAnalytics'
import { trackActivity } from '@/lib/activity/client'

const PLAN_SUBTITLES = ['Best for beginners', 'Best value per credit', 'Maximum joules']

const INR_TO_USD = 83
function toUSD(inr: number): string {
  return (inr / INR_TO_USD).toFixed(2)
}

export interface DynamicPlan {
  planId: string
  label: string
  priceINR: number
  jouleCost: number
  credits: number
  bonusCredits?: number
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
  onGuestPlanSelect?: (planId: string, email: string) => Promise<void>
}

type GuestStep = 'plans' | 'email' | 'processing' | 'success'

export default function GamePaywallModal({
  isVisible, peakScore, isLoggedIn, userId, guestToken, coinBalance = 0, guestCoinsEarned = 0,
  playingNow = null,
  leaderboardCountdown,
  plans = [],
  onClose, onLeave, onSignup, onSignin, onPlanSelect, onGuestPlanSelect,
}: Props) {
  const [selecting, setSelecting] = useState<string | null>(null)
  const [globalMethod, setGlobalMethod] = useState<'razorpay' | 'wallet'>('razorpay')
  const [isLocalhost, setIsLocalhost] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Guest-only checkout state
  const [guestStep, setGuestStep] = useState<GuestStep>('plans')
  const [selectedGuestPlan, setSelectedGuestPlan] = useState<DynamicPlan | null>(null)
  const [guestEmail, setGuestEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const emailInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setIsLocalhost(window.location.hostname === 'localhost')
    setMounted(true)
  }, [])

  // Reset guest step whenever modal visibility changes
  useEffect(() => {
    if (!isVisible) {
      setGuestStep('plans')
      setSelectedGuestPlan(null)
      setGuestEmail('')
      setEmailError('')
      setIsProcessing(false)
    }
  }, [isVisible])

  // Focus email input when switching to email step
  useEffect(() => {
    if (guestStep === 'email') {
      setTimeout(() => emailInputRef.current?.focus(), 100)
    }
  }, [guestStep])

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

  useEffect(() => {
    if (isVisible) trackActivity('engage.paywall_shown', { reason: isLoggedIn ? 'insufficient_balance' : 'guest_limit' })
  }, [isVisible, isLoggedIn])

  // Logged-in plan selection
  const handleBuy = (planId: string) => {
    if (selecting) return
    setSelecting(planId)
    emitGameEvent('PLAN_SELECTED', { userId, guestToken, planId, method: globalMethod })
    onPlanSelect(planId, globalMethod)
    setTimeout(() => setSelecting(null), 3000)
  }

  // Guest: step 1 — plan selected
  const handleGuestPlanClick = (plan: DynamicPlan) => {
    setSelectedGuestPlan(plan)
    setGuestEmail('')
    setEmailError('')
    setGuestStep('email')
    emitGameEvent('GUEST_PLAN_SELECTED', { guestToken, planId: plan.planId })
  }

  // Guest: step 2 — email submitted, initiate payment
  const handleGuestEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const email = guestEmail.trim()
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(email)) {
      setEmailError('Please enter a valid email address.')
      return
    }
    if (!selectedGuestPlan || !onGuestPlanSelect) return
    setEmailError('')
    setIsProcessing(true)
    try {
      await onGuestPlanSelect(selectedGuestPlan.planId, email)
    } catch (err: any) {
      setEmailError(err.message || 'Payment failed. Please try again.')
      setIsProcessing(false)
    }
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
      onClick={onClose}
    >
      <div
        className={`relative w-full rounded-2xl border border-white/10 bg-[#0f1117] shadow-[0_0_50px_-12px_rgba(99,102,241,0.4)] transition-transform duration-300 max-h-[90vh] flex flex-col ${isLoggedIn || !isLoggedIn ? 'max-w-2xl' : 'max-w-md'}`}
        style={{ transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(16px)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Ambient glow */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-indigo-600/15 blur-[60px] rounded-full" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-full text-gray-500 hover:text-white hover:bg-white/10 transition-all"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="relative flex items-center gap-3 mb-0 pr-8 px-5 pt-5 pb-4">
          {/* Back button for guest email step */}
          {!isLoggedIn && guestStep === 'email' && (
            <button
              onClick={() => { setGuestStep('plans'); setEmailError('') }}
              className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm mr-1"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 flex-shrink-0">
            <Lock className="h-5 w-5 text-gray-300" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {!isLoggedIn && guestStep === 'email'
                ? `Enter your email — ${selectedGuestPlan?.label}`
                : 'Keep playing — unlock more rounds'}
            </h2>
            <p className="text-xs text-gray-400">
              {!isLoggedIn && guestStep === 'email'
                ? "We'll create your account and send login details"
                : peakScore > 0 ? `Best score: ${peakScore}%  · ` : ''}
              {(!isLoggedIn && guestStep === 'email') ? '' : 'Free credits used for today'}
            </p>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-5 pb-5 scrollbar-hide">

          {/* Countdown + social proof */}
          {(isLoggedIn || (!isLoggedIn && guestStep === 'plans')) && (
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
          )}

          {/* ── GUEST: EMAIL STEP ── */}
          {!isLoggedIn && guestStep === 'email' && selectedGuestPlan && (
            <div className="flex flex-col gap-4">
              {/* Plan summary card */}
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/30 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Selected plan</p>
                  <p className="font-bold text-white">{selectedGuestPlan.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {selectedGuestPlan.credits} credits
                    {(selectedGuestPlan.bonusCredits ?? 0) > 0 && (
                      <span className="text-emerald-400 font-semibold"> +{selectedGuestPlan.bonusCredits} bonus</span>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-white">${toUSD(selectedGuestPlan.priceINR)}</p>
                  <p className="text-[10px] text-gray-500">one-time · ₹{selectedGuestPlan.priceINR}</p>
                </div>
              </div>

              {/* Email form */}
              <form onSubmit={handleGuestEmailSubmit} className="flex flex-col gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">
                    Your email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <input
                      ref={emailInputRef}
                      type="email"
                      value={guestEmail}
                      onChange={e => { setGuestEmail(e.target.value); setEmailError('') }}
                      placeholder="you@example.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/60 focus:bg-white/8 transition-all"
                      disabled={isProcessing}
                      autoComplete="email"
                    />
                  </div>
                  {emailError && (
                    <p className="text-xs text-red-400 mt-1.5">{emailError}</p>
                  )}
                </div>

                <p className="text-[11px] text-gray-500 leading-relaxed">
                  A new account will be created with this email. Your <strong className="text-gray-300">login password</strong> will be sent to this provided email address so you can sign in later.
                </p>

                <button
                  type="submit"
                  disabled={isProcessing || !guestEmail.trim()}
                  className="relative flex h-[50px] w-full items-center justify-center gap-2 rounded-[16px] bg-gradient-to-r from-[#5B2EFF] via-[#7A3FFF] to-[#8E39FF] text-[15px] font-semibold text-white transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <span className="mr-1 text-[15px]">✦</span>
                      Continue to Payment · ${toUSD(selectedGuestPlan.priceINR)}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onSignin}
                  className="flex w-full items-center justify-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                >
                  Already have an account? Sign in
                </button>
              </form>
            </div>
          )}

          {/* ── GUEST: PLANS STEP ── */}
          {!isLoggedIn && guestStep === 'plans' && (
            <div className="relative w-full flex flex-col mx-auto gap-4">

              {/* Joules earned card (if any) */}
              {guestCoinsEarned > 0 && (
                <div className="relative overflow-hidden rounded-[18px] border border-[#2A2344] bg-[#12101D] px-4 py-3 flex items-center justify-between">
                  <div className="absolute right-[-40px] top-[-30px] h-[120px] w-[120px] rounded-full bg-yellow-400/10 blur-3xl" />
                  <div>
                    <p className="text-[11px] text-white/50">You've earned</p>
                    <p className="text-2xl font-black text-[#FFC400] leading-tight">
                      {guestCoinsEarned.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                      <span className="text-sm font-semibold ml-1 text-[#FFC400]/70">Joules</span>
                    </p>
                    <p className="text-[10px] text-white/30 mt-0.5">Sign up to claim them</p>
                  </div>
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules"
                    width={48}
                    height={48}
                    className="relative drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]"
                  />
                </div>
              )}

              {/* Plans grid */}
              {plans.length > 0 && (
                <div
                  className={`grid gap-x-3 gap-y-9 sm:gap-y-6 ${plans.length === 2 ? 'grid-cols-2' : plans.length >= 3 ? 'grid-cols-3' : 'grid-cols-1'}`}
                  style={{ paddingTop: plans.some(p => p.badge) ? '14px' : '0' }}
                >
                  {plans.map((plan: DynamicPlan, index: number) => {
                    const isHighlight = index === 1 && plans.length >= 2
                    const subtitle = PLAN_SUBTITLES[index] || plan.period

                    return (
                      <div
                        key={plan.planId}
                        className={`relative flex flex-col rounded-xl transition-all duration-200 cursor-pointer group
                          ${isHighlight
                            ? 'border border-indigo-500/40 bg-indigo-950/30 shadow-[0_0_20px_rgba(99,102,241,0.15)] hover:border-indigo-400/70 hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] hover:-translate-y-0.5'
                            : 'border border-white/8 bg-white/3 hover:border-white/20 hover:bg-white/6 hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
                          }`}
                        onClick={() => handleGuestPlanClick(plan)}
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
                          {/* Name */}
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

                          {/* Price */}
                          <div className="flex items-start gap-0.5 mb-0.5">
                            <span className="text-sm font-bold text-white mt-1">$</span>
                            <span className="text-4xl font-black text-white leading-none">{toUSD(plan.priceINR)}</span>
                          </div>
                          <p className="text-[10px] text-gray-500 mb-2.5">
                            one-time <span className="text-gray-600">/ ₹{plan.priceINR}</span>
                          </p>

                          <div className="h-px bg-white/6 mb-2.5" />

                          {/* Features */}
                          <div className="space-y-1.5 flex-1 mb-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                                <Check className="h-3 w-3 flex-shrink-0 text-indigo-400" />Credits
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[11px] font-bold text-white">{plan.credits.toLocaleString()}</span>
                                {(plan.bonusCredits ?? 0) > 0 && (
                                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-1 rounded">
                                    +{plan.bonusCredits} bonus
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                                <Check className="h-3 w-3 flex-shrink-0 text-indigo-400" />Earn
                              </div>
                              <span className="flex items-center gap-1 text-[11px] font-bold text-white">
                                up to {plan.maxEarnings.toLocaleString(undefined, { maximumFractionDigits: 1 })}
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

                          {/* CTA */}
                          <button
                            onClick={() => handleGuestPlanClick(plan)}
                            className={`w-full rounded-xl py-2.5 text-center text-xs font-bold text-white active:scale-[0.97] transition-all
                              ${isHighlight
                                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 border border-indigo-400/40 shadow-[0_4px_12px_rgba(99,102,241,0.35)]'
                                : 'bg-[#0f1117] hover:bg-[#151720] border border-white/20 hover:border-white/35 shadow-[0_2px_8px_rgba(0,0,0,0.2)]'
                              }`}
                          >
                            Buy now
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              <p className="text-center text-[10px] text-gray-600">
                Credits added instantly · Never expire · Account created automatically
              </p>

            </div>
          )}

          {/* ── LOGGED-IN: Original plan cards ── */}
          {isLoggedIn && (
            <div className="relative">
              {/* Wallet card + global payment toggle */}
              <div className="mb-4 rounded-xl border border-white/10 bg-white/4 overflow-hidden">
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
                      <p className="text-base font-black text-white leading-tight mt-0.5">{coinBalance.toLocaleString(undefined, { maximumFractionDigits: 1 })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3 text-gray-500" />
                    <span className="text-[10px] text-gray-500">Earn on every round</span>
                  </div>
                </div>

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
                    Pay in USD
                  </button>
                  <div className="w-px bg-white/8" />
                  <div className="relative group flex-1 flex">
                    <button
                      onClick={() => setGlobalMethod('wallet')}
                      disabled={coinBalance <= 0}
                      className={`flex w-full items-center justify-center gap-2 py-3 text-xs font-semibold transition-all disabled:opacity-40 disabled:pointer-events-none
                        ${globalMethod === 'wallet'
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                      <Wallet className="h-3.5 w-3.5" />
                      Pay with Joules
                    </button>
                    {coinBalance <= 0 && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max rounded-lg bg-gray-900 border border-white/10 px-3 py-1.5 text-[10px] font-semibold text-gray-200 shadow-xl transition-all duration-150 scale-0 group-hover:scale-100 z-50 pointer-events-none">
                        You don't have enough Joules
                        {/* Tooltip arrow */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Plan cards */}
              <div
                className={`grid gap-x-3 gap-y-9 sm:gap-y-6 mb-3 ${plans.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}
                style={{ paddingTop: plans.some(p => p.badge) ? '14px' : '0' }}
              >
                {plans.map((plan: DynamicPlan, index: number) => {
                  const canPayWallet = coinBalance >= plan.jouleCost
                  const isSelecting = selecting === plan.planId
                  const isHighlight = index === 1 && plans.length >= 2
                  const subtitle = PLAN_SUBTITLES[index] || plan.period
                  const usingWallet = globalMethod === 'wallet' && canPayWallet
                  const showWalletPrice = globalMethod === 'wallet'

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
                      {plan.badge && (
                        <div className="absolute -top-3.5 inset-x-0 flex justify-center">
                          <span className="whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white leading-4">
                            {plan.badge}
                          </span>
                        </div>
                      )}

                      <div className="p-3.5 flex flex-col flex-1">
                        <div className="flex items-start justify-between mb-2.5">
                          <div>
                            <p className="text-sm font-bold text-white leading-tight">{plan.label}</p>
                            <p className="text-[10px] text-gray-500 mt-0.5">{subtitle}</p>
                          </div>
                          <div className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/10 bg-white/5 flex-shrink-0">
                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={16} height={16} />
                          </div>
                        </div>

                        <div className="flex items-start gap-0.5 mb-0.5">
                          {showWalletPrice ? (
                            <>
                              <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={18} height={18} className="mt-1 drop-shadow-[0_0_6px_rgba(234,179,8,0.5)]" />
                              <span className="text-4xl font-black text-white leading-none ml-0.5">{plan.jouleCost.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                            </>
                          ) : (
                            <>
                              <span className="text-sm font-bold text-white mt-1">$</span>
                              <span className="text-4xl font-black text-white leading-none">{toUSD(plan.priceINR)}</span>
                            </>
                          )}
                        </div>
                        {!showWalletPrice && (
                          <p className="text-[10px] text-gray-500 mb-2.5">
                            one-time <span className="text-gray-600">/ ₹{plan.priceINR}</span>
                          </p>
                        )}
                        {showWalletPrice && <p className="text-[10px] text-gray-500 mb-2.5">one-time</p>}

                        <div className="h-px bg-white/6 mb-2.5" />

                        <div className="space-y-1.5 flex-1 mb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                              <Check className="h-3 w-3 flex-shrink-0 text-indigo-400" />Credits
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[11px] font-bold text-white">{plan.credits.toLocaleString()}</span>
                              {(plan.bonusCredits ?? 0) > 0 && (
                                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-1 rounded">
                                  +{plan.bonusCredits} bonus
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                              <Check className="h-3 w-3 flex-shrink-0 text-indigo-400" />Earn
                            </div>
                            <span className="flex items-center gap-1 text-[11px] font-bold text-white">
                              up to {plan.maxEarnings.toLocaleString(undefined, { maximumFractionDigits: 1 })}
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

                        <button
                          onClick={() => handleBuy(plan.planId)}
                          disabled={!!selecting || (globalMethod === 'wallet' && !canPayWallet)}
                          className={`w-full rounded-xl py-2.5 text-center text-xs font-bold text-white active:scale-[0.97] transition-all disabled:opacity-40 disabled:cursor-not-allowed
                            ${isHighlight
                              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 border border-indigo-400/40 shadow-[0_4px_12px_rgba(99,102,241,0.35)]'
                              : 'bg-[#0f1117] hover:bg-[#151720] border border-white/20 hover:border-white/35 shadow-[0_2px_8px_rgba(0,0,0,0.2)]'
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

        </div>

        {/* Sticky footer for guest plans — always visible */}
        {!isLoggedIn && guestStep === 'plans' && (
          <div className="flex-shrink-0 px-5 pb-5 pt-3 border-t border-white/6 bg-[#0f1117]">
            <div className="flex flex-col gap-2">
              <p className="text-center text-[11px] text-gray-500">Or create a free account first</p>
              <div className="flex gap-2">
                <button
                  onClick={onSignup}
                  className="relative flex h-[42px] flex-1 items-center justify-center rounded-[14px] bg-gradient-to-r from-[#5B2EFF] via-[#7A3FFF] to-[#8E39FF] text-[13px] font-semibold text-white transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                >
                  <span className="mr-1.5 text-[13px]">✦</span>
                  Create Free account
                </button>
                <button
                  onClick={onSignin}
                  className="flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[14px] border border-white/10 bg-white/5 text-[13px] font-medium text-gray-300 hover:bg-white/10 hover:text-white active:scale-[0.98] transition-all"
                >
                  Sign in
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
