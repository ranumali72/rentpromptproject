"use client"

import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter, useSearchParams } from "next/navigation"
import { Brain, ChevronRight, Clock, Flame, Sparkles, Star, Trophy, Zap, AlertTriangle } from "lucide-react"
import { toast } from "sonner"
import { BackButton } from "@/components/ui/helper/backbutton"

import { buildLeaderboardChallengeMessage } from "@/lib/gameShare"
import { fetchGameDashboardStats, startGameRound, fetchGameConfig } from "@/services/game/gameService"
import type { DynamicPlan } from "@/components/game/GamePaywallModal"

const GAME_NAME = 'say-what-you-see'
import { useAuthModal } from "@/components/Auth/AuthModal"
import { useUser } from "@/app/context/UserContext"
import { useTrialSession } from "@/hooks/useTrialSession"
import TrialProgressDots from "@/components/game/TrialProgressDots"
import GamePaywallModal from "@/components/game/GamePaywallModal"
import { emitGameEvent } from "@/lib/gameAnalytics"

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'

// Resolved dynamically so admin plan label changes are reflected without a deploy
const getPlanLabel = (plans: DynamicPlan[], planId: string) =>
  plans.find(p => p.planId === planId)?.label ?? planId

function loadRazorpayScript(): Promise<boolean> {
  return new Promise(resolve => {
    if (typeof (window as any).Razorpay !== 'undefined') return resolve(true)
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })
}

type Difficulty = "easy" | "medium" | "hard"

const difficultyConfig = {
  easy: {
    label: "Cadet",
    label2: "Easy",
    icon: <Zap className="h-8 w-8" />,
    description: "Simple scenes, 1-2 subjects, basic colors",
    example: '"A single red apple resting on a white marble tabletop. The background is slightly blurred."',
    timeLimit: "60 seconds",
    maxCoins: 10,
    iconColor: "text-emerald-400",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
  },
  medium: {
    label: "Warrior",
    label2: "Medium",
    icon: <Brain className="h-8 w-8" />,
    description: "Scene + mood + basic style hint",
    example: '"A warrior standing on a mountain peak at dawn, silhouette against golden light, epic and powerful atmosphere"',
    timeLimit: "3 minutes",
    maxCoins: 20,
    iconColor: "text-violet-400",
    badgeColor: "bg-violet-500/10 text-violet-300 border border-violet-500/20",
  },
  hard: {
    label: "Legend",
    label2: "Hard",
    icon: <Flame className="h-8 w-8" />,
    description: "Artistic style, detailed composition, lighting",
    example: '"A phoenix being reborn from intense flames, ultra-detailed feathers, cinematic volumetric lighting, photorealistic style"',
    timeLimit: "5 minutes",
    maxCoins: 50,
    iconColor: "text-orange-400",
    badgeColor: "bg-orange-500/10 text-orange-300 border border-orange-500/20",
  },
}

const categories = ["all", "nature", "architecture", "abstract", "portrait", "fantasy", "art", "food", "people", "animals", "space", "technology"]

const getRandomPlayingNow = () => Math.floor(Math.random() * (50 - 20 + 1)) + 20

// Show real count only when 50+ unique players confirmed active
const resolvePlayingNow = (realCount: number) =>
  realCount >= 50 ? realCount : getRandomPlayingNow()

function AutoStartCountdown() {
  const [count, setCount] = useState(3)

  useEffect(() => {
    if (count <= 0) return
    const t = setTimeout(() => setCount((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [count])

  const label = count === 0 ? "GO!" : String(count)
  const color =
    count === 3 ? "#a78bfa" :
    count === 2 ? "#818cf8" :
    count === 1 ? "#f472b6" :
    "#34d399"

  return (
    <div className="min-h-screen bg-[#070010] flex flex-col items-center justify-center gap-6 text-white">
      <p className="text-sm font-semibold uppercase tracking-widest text-violet-400 animate-pulse">Get Ready!</p>
      <motion.div
        key={label}
        initial={{ scale: 1.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative flex items-center justify-center"
      >
        <div className="absolute w-40 h-40 rounded-full blur-2xl opacity-30" style={{ background: color }} />
        <div className="w-36 h-36 rounded-full border-4 flex items-center justify-center shadow-2xl" style={{ borderColor: color }}>
          <span className="text-7xl font-black" style={{ color }}>{label}</span>
        </div>
      </motion.div>
      <p className="text-xs text-gray-500 mt-2">Starting your game...</p>
    </div>
  )
}

export default function SayWhatYouSeeLanding({ className = "" }: { className?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { openModal } = useAuthModal()
  const { user } = useUser()
  const { trial, recordPlay, ensureGuestToken } = useTrialSession(user)

  const [loading, setLoading] = useState<Difficulty | null>(null)
  const [playingNow, setPlayingNow] = useState<number | null>(null)
  const [topUser, setTopUser] = useState<{ name: string; username: string; totalEarned: number } | null>(null)
  const [totalJoules, setTotalJoules] = useState(0)
  const [dailyResetCountdown, setDailyResetCountdown] = useState("--h --m")
  const [strikeInfo, setStrikeInfo] = useState<{ strikeCount: number; strikeStatus: string } | null>(null)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [challengeMessage, setChallengeMessage] = useState<string | null>(null)
  const [autoStarting, setAutoStarting] = useState(() => searchParams.get("autoplay") === "1")
  const [showPaywall, setShowPaywall] = useState(false)
  const [gamePlans, setGamePlans] = useState<DynamicPlan[]>([])
  const autoplayFiredRef = useRef(false)
  const paywallAutoShownRef = useRef(false)

  // Guest sync is handled inside useTrialSession automatically on user change

  // Paywall is shown when: user clicks play and is blocked, OR auto-shown once server confirms credits are exhausted.

  // Auto-show paywall when trial is fully exhausted (after loading completes)
  useEffect(() => {
    if (!trial.isLoading && trial.trialExhausted && !trial.isPremium && !showPaywall && !paywallAutoShownRef.current) {
      setShowPaywall(true)
      paywallAutoShownRef.current = true
      emitGameEvent('PAYWALL_AUTO_SHOWN', { userId: user?.id, guestToken: trial.guestToken, playsUsed: trial.playsUsed })
    }
  }, [trial.isLoading, trial.trialExhausted, trial.isPremium, showPaywall, user?.id, trial.guestToken, trial.playsUsed])

  // Notify guest that their credits were claimed on their account
  useEffect(() => {
    if (!trial.isLoading && trial.tokenClaimed) {
      const email = trial.claimedByEmail
      toast.info(
        email
          ? `Your free credits were claimed on ${email}. Login to use them! 🎮`
          : 'Your free credits were already claimed on your account. Login to use them! 🎮'
      )
    }
  }, [trial.isLoading, trial.tokenClaimed])

  // Analytics — fire once when crossing each threshold
  useEffect(() => {
    if (trial.isLoading || trial.isPremium) return
    const soft = Math.max(1, Math.floor(trial.maxPlays * 0.6))
    if (trial.playsUsed === soft) {
      emitGameEvent('SOFT_HOOK_SHOWN', { userId: user?.id, guestToken: trial.guestToken })
    }
    if (trial.playsRemaining === 4) {  // entering the < 5 urgency zone
      emitGameEvent('URGENCY_NUDGE_SHOWN', { userId: user?.id, guestToken: trial.guestToken })
    }
  }, [trial.playsUsed, trial.playsRemaining, trial.isLoading, trial.isPremium, trial.maxPlays, user, trial.guestToken])

  useEffect(() => {
    const loadStats = async () => {
      try {
        // Fetch plans from DB config (admin can change anytime)
        fetchGameConfig(GAME_NAME).then(cfg => {
          if (cfg?.plans?.length) setGamePlans(cfg.plans)
        }).catch(() => {})

        const dashboardData = await fetchGameDashboardStats()
        if (dashboardData?.strike_info) {
          setStrikeInfo({
            strikeCount: dashboardData.strike_info.strikeCount,
            strikeStatus: dashboardData.strike_info.strikeStatus,
          })
        }
        const earningUsers = dashboardData?.daily_stats || []
        if (earningUsers.length > 0) {
          setTopUser({ name: earningUsers[0].name || earningUsers[0].username, username: earningUsers[0].username, totalEarned: earningUsers[0].totalEarned })
        } else {
          setTopUser(null)
        }
        const total = earningUsers.reduce((sum: number, usr: any) => sum + (usr.totalEarned || 0), 0)
        setTotalJoules(total)

        const realCount = dashboardData?.live_players?.total ?? 0
        setPlayingNow(resolvePlayingNow(realCount))
      } catch (error) {
        console.error("Error loading game top stats", error)
      }
    }

    const updateReset = () => {
      const now = new Date()
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      const diffMs = nextMidnight.getTime() - now.getTime()
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      setDailyResetCountdown(`${hours}h ${mins}m`)
    }

    loadStats()
    updateReset()

    const resetInterval = setInterval(updateReset, 60 * 1000)
    const playingNowInterval = setInterval(loadStats, 3.5 * 60 * 1000)

    return () => {
      clearInterval(resetInterval)
      clearInterval(playingNowInterval)
    }
  }, [])

  useEffect(() => {
    const autoplay = searchParams.get("autoplay")
    const difficulty = searchParams.get("difficulty") as Difficulty | null
    const category = searchParams.get("category")

    if (autoplay === "1" && difficulty) {
      if (autoplayFiredRef.current) return
      autoplayFiredRef.current = true
      const cat = category || "all"
      setSelectedCategory(cat)
      handleSelect(difficulty, cat).catch(() => setAutoStarting(false))
    } else {
      setAutoStarting(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!searchParams.get("challenge")) {
      setChallengeMessage(null)
      return
    }
    const message = buildLeaderboardChallengeMessage(new URLSearchParams(searchParams.toString()))
    setChallengeMessage(message)
    const cacheKey = `game-challenge:${searchParams.toString()}`
    if (sessionStorage.getItem(cacheKey)) return
    toast.success(message)
    sessionStorage.setItem(cacheKey, "1")
  }, [searchParams])

  const handleSelect = async (difficulty: Difficulty, categoryOverride?: string) => {
    const activeCategory = categoryOverride ?? selectedCategory

    if (!trial.isLoading && trial.trialExhausted && !trial.isPremium) {
      if (trial.tokenClaimed) {
        const email = trial.claimedByEmail
        toast.info(
          email
            ? `Your free credits were claimed on ${email}. Login to use them! 🎮`
            : 'Your free credits were already claimed on your account. Login to use them! 🎮'
        )
      }
      setShowPaywall(true)
      setAutoStarting(false)
      emitGameEvent('PAYWALL_SHOWN', { userId: user?.id, guestToken: trial.guestToken, playsUsed: trial.playsUsed })
      emitGameEvent('TRIAL_EXHAUSTED', { userId: user?.id, guestToken: trial.guestToken })
      return
    }

    setLoading(difficulty)
    try {
      const guestToken = await ensureGuestToken()
      const data = await startGameRound(
        difficulty,
        activeCategory === "all" ? undefined : activeCategory,
        guestToken,
        GAME_NAME,
      )

      // 403 TRIAL_EXHAUSTED from backend (race condition fallback)
      if (data.error === 'TRIAL_EXHAUSTED') {
        setShowPaywall(true)
        setAutoStarting(false)
        emitGameEvent('TRIAL_EXHAUSTED', { userId: user?.id, guestToken: trial.guestToken })
        setLoading(null)
        return
      }

      recordPlay()
      emitGameEvent('GAME_STARTED', {
        userId: user?.id || null,
        guestToken: trial.guestToken,
        difficulty,
        category: activeCategory,
        playsUsed: trial.playsUsed + 1,
      })
      emitGameEvent('TRIAL_PLAY_CONSUMED', { userId: user?.id, guestToken: trial.guestToken, playsUsed: trial.playsUsed + 1 })

      sessionStorage.setItem(
        "gameRound",
        JSON.stringify({
          roundId: data.roundId,
          targetImageUrl: data.targetImageUrl,
          timeLimit: data.timeLimit,
          difficulty,
          category: activeCategory === "all" ? "general" : activeCategory,
          guestToken: guestToken ?? undefined,
          startedAt: data.startedAt,
        }),
      )
      router.push("/ai-games/say-what-you-see/play")
    } catch (error: any) {
      if (error.message?.includes('TRIAL_EXHAUSTED')) {
        setShowPaywall(true)
        setAutoStarting(false)
        emitGameEvent('TRIAL_EXHAUSTED', { userId: user?.id, guestToken: trial.guestToken })
      } else {
        toast.error(error.message || "Failed to start game")
        setAutoStarting(false)
      }
      setLoading(null)
    }
  }

  const handlePaywallLeave = () => {
    emitGameEvent('SESSION_ABANDONED', { userId: user?.id, guestToken: trial.guestToken })
    router.push('/ai-games')
  }

  // Thresholds scale with maxPlays: soft hook at 60%, urgency at 80%
  const softHookThreshold = Math.max(1, Math.floor(trial.maxPlays * 0.6))
  const softHookVisible = !trial.isLoading && !trial.isPremium && trial.playsUsed >= softHookThreshold && trial.playsRemaining >= 5 && !trial.trialExhausted
  // Urgency nudge: fewer than 5 plays remain (only meaningful when maxPlays >= 10; guests see soft hook instead)
  const urgencyThreshold = trial.maxPlays >= 10 ? 5 : 2
  const urgencyVisible = !trial.isLoading && !trial.isPremium && trial.playsRemaining > 0 && trial.playsRemaining < urgencyThreshold && !trial.trialExhausted

  if (autoStarting) {
    return <AutoStartCountdown />
  }

  return (
    <div className={`min-h-screen bg-[#070010] px-4 pb-14 pt-24 text-white ${className}`}>
      {/* Paywall — full screen, closable via X or Leave */}
      <GamePaywallModal
        isVisible={showPaywall}
        peakScore={trial.peakScore}
        playsUsed={trial.playsUsed}
        isLoggedIn={trial.isLoggedIn}
        userId={user?.id ?? null}
        guestToken={trial.guestToken}
        coinBalance={trial.coinBalance}
        playingNow={playingNow}
        leaderboardCountdown={dailyResetCountdown}
        plans={gamePlans}
        guestCoinsEarned={trial.guestCoinsEarned}
        onClose={() => setShowPaywall(false)}
        onLeave={handlePaywallLeave}
        onSignup={() => { setShowPaywall(false); openModal('signup') }}
        onSignin={() => { setShowPaywall(false); openModal('signin') }}
        onPlanSelect={async (planId, method) => {

          // ── Wallet payment ──────────────────────────────
          if (method === 'wallet') {
            try {
              const res = await fetch(`${BACKEND_URL}/api/game/purchase/wallet`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ planId, gameName: GAME_NAME }),
              })
              const data = await res.json()
              if (data.success) {
                const bonusMsg = data.bonusCredits > 0 ? ` (+${data.bonusCredits} bonus!)` : ''
                toast.success(`${getPlanLabel(gamePlans, planId)} activated! ${data.creditsAdded} Credits added${bonusMsg} 🎮`)
                emitGameEvent('PLAN_PURCHASED', { userId: user?.id, planId, method: 'wallet' })
                setShowPaywall(false)
                setTimeout(() => window.location.reload(), 800)
              } else {
                toast.error(data.error || 'Wallet payment failed')
              }
            } catch {
              toast.error('Wallet payment failed — please try again')
            }
            return
          }
          emitGameEvent('PREMIUM_FLOW_INITIATED', { userId: user?.id, guestToken: trial.guestToken, planId })

          const loaded = await loadRazorpayScript()
          if (!loaded) { toast.error('Could not load payment gateway. Please try again.'); return }

          try {
            // 1. Create Razorpay order on backend
            const initRes = await fetch(`${BACKEND_URL}/api/game/purchase/init`, {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ planId, gameName: GAME_NAME }),
            })
            const initData = await initRes.json()
            if (!initRes.ok || !initData.success) {
              toast.error(initData.error || 'Failed to start payment')
              return
            }

            const { razorpayOrderId, amount, currency, keyId } = initData

            // 2. Open Razorpay checkout widget
            const rzp = new (window as any).Razorpay({
              key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY,
              amount: String(amount),
              currency: currency || 'INR',
              name: 'RentPrompts',
              description: getPlanLabel(gamePlans, planId) || planId,
              order_id: razorpayOrderId,
              prefill: {
                name: (user as any)?.user_name || '',
                email: (user as any)?.email || '',
              },
              theme: { color: '#7c3aed' },
              handler: async (response: any) => {
                // 3. Verify on backend
                toast.loading('Activating your plan…')
                try {
                  const verifyRes = await fetch(`${BACKEND_URL}/api/game/purchase/verify`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_signature: response.razorpay_signature,
                      planId, gameName: GAME_NAME,
                    }),
                  })
                  const verifyData = await verifyRes.json()
                  if (verifyData.success) {
                    toast.dismiss()
                    const bonusMsg = verifyData.bonusCredits > 0 ? ` (+${verifyData.bonusCredits} bonus!)` : ''
                    toast.success(`${getPlanLabel(gamePlans, planId)} activated! ${verifyData.creditsAdded} Credits added${bonusMsg} 🎮`)
                    emitGameEvent('PLAN_PURCHASED', { userId: user?.id, planId })
                    setShowPaywall(false)
                    // Refetch trial status so buttons unlock immediately
                    setTimeout(() => window.location.reload(), 800)
                  } else {
                    toast.dismiss()
                    toast.error(verifyData.error || 'Payment verification failed')
                  }
                } catch {
                  toast.dismiss()
                  toast.error('Verification failed — please contact support')
                }
              },
              modal: { ondismiss: () => toast.info('Payment cancelled') },
            })
            rzp.open()
          } catch (err: any) {
            toast.error(err.message || 'Payment error')
          }
        }}
        onGuestPlanSelect={async (planId, email) => {
          emitGameEvent('GUEST_CHECKOUT_INITIATED', { guestToken: trial.guestToken, planId, email })

          const loaded = await loadRazorpayScript()
          if (!loaded) { toast.error('Could not load payment gateway. Please try again.'); throw new Error('Razorpay load failed') }

          // 1. Create Razorpay order via guest-init (no auth required)
          const initRes = await fetch(`${BACKEND_URL}/api/game/purchase/guest-init`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ planId, email, gameName: GAME_NAME }),
          })
          const initData = await initRes.json()
          if (!initRes.ok || !initData.success) {
            throw new Error(initData.error || 'Failed to start payment')
          }

          const { razorpayOrderId, amount, currency, keyId } = initData

          // 2. Open Razorpay checkout
          return new Promise<void>((resolve, reject) => {
            const rzp = new (window as any).Razorpay({
              key: keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY,
              amount: String(amount),
              currency: currency || 'INR',
              name: 'RentPrompts',
              description: getPlanLabel(gamePlans, planId) || planId,
              order_id: razorpayOrderId,
              prefill: { email },
              handler: async (response: any) => {
                // Close modal immediately so user sees the page instead of the processing email modal
                setShowPaywall(false)
                
                // 3. Verify + create account on backend
                toast.loading('Setting up your account…')
                try {
                  const verifyRes = await fetch(`${BACKEND_URL}/api/game/purchase/guest-verify`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_signature: response.razorpay_signature,
                      planId, email, gameName: GAME_NAME,
                      guestToken: trial.guestToken,
                    }),
                  })
                  const verifyData = await verifyRes.json()
                  if (verifyData.success) {
                    toast.dismiss()
                    const bonusMsg = verifyData.bonusCredits > 0 ? ` (+${verifyData.bonusCredits} bonus!)` : ''
                    if (verifyData.isNewUser) {
                      const freeMsg = verifyData.freeCreditsAdded > 0 ? ` (includes ${verifyData.freeCreditsAdded} FREE signup credits!)` : ''
                      toast.success(`Account created! ${verifyData.creditsAdded} Credits added${bonusMsg}${freeMsg} — check ${email} for login password 🎮`, { duration: 8000 })
                    } else {
                      toast.success(`${getPlanLabel(gamePlans, planId)} activated! ${verifyData.creditsAdded} Credits added${bonusMsg} 🎮`)
                    }
                    emitGameEvent('GUEST_CHECKOUT_COMPLETED', { guestToken: trial.guestToken, planId, email })
                    setShowPaywall(false)
                    setTimeout(() => window.location.reload(), 1500)
                    resolve()
                  } else {
                    toast.dismiss()
                    toast.error(verifyData.error || 'Payment verification failed')
                    setShowPaywall(true)
                    reject(new Error(verifyData.error || 'Verification failed'))
                  }
                } catch {
                  toast.dismiss()
                  toast.error('Verification failed — please contact support')
                  setShowPaywall(true)
                  reject(new Error('Verification failed'))
                }
              },
              modal: {
                ondismiss: () => {
                  toast.info('Payment cancelled')
                  reject(new Error('Payment cancelled'))
                },
              },
            })
            rzp.open()
          })
        }}
      />

      <div className="mx-auto max-w-5xl mb-6">
        <BackButton fallbackUrl="/ai-games" className="border-white/10 bg-white/5 hover:bg-white/10" />
      </div>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5">
          <Star className="h-4 w-4 text-violet-400" />
          <span className="text-sm font-medium text-violet-300">AI Image Prompt Challenge</span>
        </div>
        <h1 className="mb-4 text-4xl font-black tracking-tight md:text-6xl">
          Say <span className="text-secondary-foreground">What You See</span>
        </h1>
        <p className="mx-auto mb-6 max-w-2xl text-lg text-[hsl(var(--muted-foreground))]">
          An AI-generated image is shown. Write the prompt that could recreate it. Earn joules based on how close your image looks.
        </p>

        {challengeMessage && (
          <div className="mx-auto mb-6 max-w-3xl rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            <span className="font-semibold">Challenge received:</span> {challengeMessage}
          </div>
        )}

        {/* Guest earnings wallet shown inside TrialProgressDots */}

        {/* Trial progress — always rendered (uses stale cache or skeleton while loading) */}
        {!trial.isPremium && (
          <div className="mx-auto mb-5">
            {trial.isLoading && !trial.hasCachedData ? (
              // Skeleton shown until first real data arrives (server or localStorage cache)
              <div className="w-full max-w-sm mx-auto flex flex-col gap-2 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-32 rounded bg-white/10" />
                  <div className="h-6 w-20 rounded-full bg-white/10" />
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10" />
                <div className="flex gap-2">
                  <div className="h-6 w-24 rounded-full bg-white/10" />
                  <div className="h-6 w-28 rounded-full bg-white/10" />
                  <div className="h-6 w-24 rounded-full bg-white/10" />
                </div>
              </div>
            ) : (
              <TrialProgressDots
                gameCredits={trial.gameCredits}
                creditCosts={trial.creditCosts}
                initialFreeGames={trial.maxPlays}
                isLoggedIn={trial.isLoggedIn}
                isPremium={trial.isPremium}
                guestCoinsEarned={trial.guestCoinsEarned}
                onGetMore={() => {
                  setShowPaywall(true)
                }}
              />
            )}
          </div>
        )}

        {/* Soft hook — round 3+ (save your score nudge) */}
        <AnimatePresence>
          {softHookVisible && !urgencyVisible && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-auto mb-5 max-w-lg rounded-2xl border border-violet-500/20 bg-violet-500/10 px-4 py-3 text-sm text-violet-200"
            >
              <span className="font-semibold">Save your progress.</span>{" "}
              {trial.isLoggedIn
                ? "Your scores are saved to your profile."
                : <>
                    <button onClick={() => openModal('signup')} className="underline font-semibold hover:text-white">
                      Create a free account
                    </button>{" "}
                    to keep your scores and earn joules.
                  </>
              }
            </motion.div>
          )}

          {/* Urgency nudge — round 4+ */}
          {urgencyVisible && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-auto mb-5 max-w-lg rounded-2xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-200"
            >
              <div className="flex items-center gap-2 justify-center">
                <AlertTriangle className="h-4 w-4 flex-shrink-0 text-orange-400" />
                <span>
                  <span className="font-bold">
                    {trial.playsRemaining === 1 ? 'Last free play!' : `Only ${trial.playsRemaining} free plays left!`}
                  </span>{" "}
                  {trial.isLoggedIn
                    ? <button onClick={() => setShowPaywall(true)} className="underline font-semibold hover:text-white">
                        Get more plays →
                      </button>
                    : <>
                        <button onClick={() => openModal('signup')} className="underline font-semibold hover:text-white">
                          Sign up free
                        </button>{" "}
                        to get {trial.maxPlays} plays/day.
                      </>
                  }
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats strip — mobile: Top Today + Joules on row 1, Playing Now below; desktop: all 3 in one row */}
        <div className="mx-auto mb-4 w-full max-w-5xl px-1 text-xs sm:text-sm">
          {/* Mobile layout */}
          <div className="flex flex-col items-center gap-2 sm:hidden">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 flex-shrink-0" />
              <span className="font-semibold">{playingNow ?? "-"}</span>
              <span className="text-gray-300">playing now</span>
            </div>
            <div className="flex items-center justify-center gap-2 w-full">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-2">
                <Trophy className="h-3.5 w-3.5 text-yellow-400 flex-shrink-0" />
                <span className="font-semibold">Top:</span>
                <span className="text-violet-300 truncate max-w-[80px]">{topUser?.name || "-"}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-2">
                <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={13} height={13} alt="Joules" className="object-contain flex-shrink-0" />
                <span className="font-semibold">{totalJoules.toLocaleString()}</span>
                <span className="text-gray-300">awarded</span>
              </div>
            </div>
          </div>
          {/* Desktop layout */}
          <div className="hidden sm:flex flex-row items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-semibold">{playingNow ?? "-"}</span>
              <span className="text-gray-300">playing now</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2">
              <Trophy className="h-4 w-4 text-yellow-400" />
              <span className="font-semibold">Top today:</span>
              <span className="text-violet-300">{topUser?.name || "-"}</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2">
              <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={16} height={16} alt="Joules" className="object-contain" />
              <span className="font-semibold">{totalJoules.toLocaleString()}</span>
              <span className="text-gray-300">Joules awarded today</span>
            </div>
          </div>
        </div>

        <div className="mx-auto mb-4 flex w-full max-w-5xl flex-row sm:flex-wrap justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar px-1 pb-2 text-xs">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat
            const label = cat.charAt(0).toUpperCase() + cat.slice(1)
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-white ${isActive ? "border-violet-400 bg-violet-500" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div className="mx-auto max-w-5xl">
          <div
            className={`mb-4 flex items-center justify-between gap-2 rounded-2xl border px-4 py-2 text-sm ${
              strikeInfo?.strikeStatus === "safe"
                ? "border-emerald-500/30 bg-emerald-500/10"
                : strikeInfo?.strikeStatus === "in_danger"
                  ? "border-amber-500/30 bg-amber-500/10"
                  : strikeInfo?.strikeStatus === "broken"
                    ? "border-red-500/30 bg-red-500/10"
                    : "border-[#372c4f] bg-[#1c1232]"
            }`}
          >
            <div className="flex items-center gap-2">
              {strikeInfo?.strikeStatus === "safe" && <Flame className="h-4 w-4 text-emerald-400" />}
              {strikeInfo?.strikeStatus === "in_danger" && <Flame className="h-4 w-4 animate-pulse text-amber-400" />}
              {(strikeInfo?.strikeStatus === "broken" || !strikeInfo) && <Sparkles className="h-4 w-4 text-gray-400" />}
              <span className="font-semibold">
                {!strikeInfo || strikeInfo.strikeStatus === "no_streak"
                  ? "No streak yet - start playing!"
                  : strikeInfo.strikeStatus === "broken"
                    ? "Streak broken! Start a new one today"
                    : strikeInfo.strikeStatus === "in_danger"
                      ? `${strikeInfo.strikeCount}-day streak in danger!`
                      : `You're on a ${strikeInfo.strikeCount}-day streak!`}
              </span>
            </div>
            <div className="text-right text-xs text-gray-300 sm:text-sm">
              {strikeInfo?.strikeStatus === "safe" && "Streak safe"}
              {strikeInfo?.strikeStatus === "in_danger" && "Play today to keep it alive"}
              {(!strikeInfo || strikeInfo.strikeStatus === "no_streak" || strikeInfo.strikeStatus === "broken") && "Play now to build a streak"}
            </div>
          </div>

          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#352c45] bg-[#15102a] px-4 py-4 md:flex-row md:items-center">
            <div className="flex flex-col gap-1.5 text-left min-w-0">
              <p className="text-xs uppercase tracking-wide text-gray-400">Leaderboard closes in</p>
              <p className="text-2xl font-black leading-none">{dailyResetCountdown}</p>

              {/* Real live stats */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                {topUser && (
                  <span className="text-xs text-gray-300 flex items-center gap-1">
                    🏆 <span className="text-white font-semibold">{topUser.name}</span>
                    <span className="text-gray-500">leading with</span>
                    <span className="text-yellow-400 font-bold flex items-center gap-0.5">
                      {topUser.totalEarned.toLocaleString()}
                      <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={12} height={12} className="inline-block" />
                    </span>
                  </span>
                )}
                {/* Removed totalJoules awarded today */}
              </div>

              {/* Streak bonus hint */}
              <p className="text-[11px] text-gray-500 mt-0.5">
                {strikeInfo && strikeInfo.strikeCount >= 10
                  ? `🔥 ${strikeInfo.strikeCount}-day streak active — +5 bonus Joules per round`
                  : strikeInfo && strikeInfo.strikeCount > 0
                    ? `${strikeInfo.strikeCount}-day streak · 10 days = +5 bonus Joules per round`
                    : 'Build a 10-day streak to earn +5 bonus Joules on every round'}
              </p>
            </div>

            <button
              onClick={() => document.getElementById("difficulty-cards")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="flex-shrink-0 rounded-full bg-violet-500 px-5 py-2 text-sm font-bold text-white hover:bg-violet-400 transition-colors"
            >
              Compete Now
            </button>
          </div>

          {/* Daily One-Image Challenge entry */}
          <Link
            href="/ai-games/daily-challenge"
            className="group mb-5 flex items-center justify-between gap-3 rounded-2xl border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-red-500/10 px-4 py-3 transition-all hover:from-orange-500/20 hover:to-red-500/20"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Flame className="h-5 w-5 shrink-0 text-orange-400" />
              <div className="min-w-0 text-left">
                <p className="truncate text-sm font-bold text-white">Daily One-Image Challenge</p>
                <p className="truncate text-xs text-gray-300">Same image for everyone · one shot · top 3 win joules at midnight</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-orange-300 transition-transform group-hover:translate-x-0.5">
              Play <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </motion.div>

      <div id="difficulty-cards" className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
        {(Object.entries(difficultyConfig) as [Difficulty, typeof difficultyConfig.easy][]).map(([key, cfg], index) => (
          <motion.button
            key={key}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect(key)}
            disabled={loading !== null}
            className="flex flex-col rounded-3xl border border-white/5 bg-[#0e061b] p-6 text-left transition-all duration-300 hover:bg-[#130924] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <div className={`${cfg.iconColor} mb-4`}>{cfg.icon}</div>
            <div className="mb-3 flex w-full items-start justify-between gap-2">
              <h3 className="text-2xl font-bold">{cfg.label}</h3>
              <span className={`flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${cfg.badgeColor}`}>
                Earn up to {cfg.maxCoins}
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Coin"
                  width={14}
                  height={14}
                  className="ml-1 inline-block"
                />
              </span>
            </div>
            <p className="mb-4 h-10 line-clamp-2 text-sm text-[#a1a1aa]">{cfg.description}</p>
            <p className="mb-6 min-h-[40px] text-[13px] italic text-[#71717a]">eg: {cfg.example}</p>
            <div className="mb-6 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#71717a]" />
              <span className="text-sm font-medium text-[#a1a1aa]">{cfg.timeLimit}</span>
            </div>
            <div className="mt-auto inline-flex h-11 w-full items-center justify-center rounded-md bg-gradient-to-tr from-violet-500 to-primary to-40% px-8 text-sm font-medium text-primary-foreground transition-all duration-300 hover:-translate-y-1 hover:opacity-80">
              {loading === key ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Start {cfg.label2}</span>
                  <ChevronRight className="ml-2 h-4 w-4" />
                </>
              )}
            </div>

            {/* Credit cost indicator */}
            {!trial.isPremium && (
              <div className="mt-2 flex items-center justify-center gap-1 text-[11px]">
                <span className="text-white/30">Uses</span>
                <span className={`font-bold px-1.5 py-0.5 rounded-full text-[10px]
                  ${key === 'easy' ? 'bg-emerald-500/15 text-emerald-400' :
                    key === 'medium' ? 'bg-violet-500/15 text-violet-400' :
                    'bg-orange-500/15 text-orange-400'}
                `}>
                  {trial.creditCosts[key as keyof typeof trial.creditCosts]} Credit{trial.creditCosts[key as keyof typeof trial.creditCosts] !== 1 ? 's' : ''}
                </span>
              </div>
            )}
          </motion.button>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-5xl rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#12091f] via-[#0d0617] to-[#151029] p-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-center px-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-gray-300">
              Focused game page
            </div>
            <h2 className="text-3xl font-black md:text-4xl">Only the game, no distractions.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400 md:text-base">
              This page is now dedicated to Say What You See so players can jump straight into the challenge without extra community sections in the way.
            </p>
          </div>
          <div className="rounded-3xl border border-violet-500/20 bg-violet-500/10 p-5">
            <p className="text-sm font-semibold text-violet-200">Looking for the full game hub?</p>
            <p className="mt-2 text-sm text-gray-300">Browse all AI games, featured posters, and the leaderboard from the new hub page.</p>
            <Link
              href="/ai-games"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500/30"
            >
              Go to AI Games
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}