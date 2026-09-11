"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Bug, Sparkles, Flame, Trophy } from "lucide-react"

import { useUser } from "@/app/context/UserContext"
import { useAuthModal } from "@/components/Auth/AuthModal"
import { usePromptDebuggerTrialSession } from "@/hooks/usePromptDebuggerTrialSession"
import { startPromptDebuggerRound, fetchMyPromptDebuggerStats } from "@/services/game/promptDebuggerService"
import { getLevelLabel, getLevelSkill } from "@/types/promptDebugger"
import PromptDebuggerLevelBar from "./PromptDebuggerLevelBar"
import GamePaywallModal, { type DynamicPlan } from "@/components/game/GamePaywallModal"
import { BackButton } from "@/components/ui/helper/backbutton"
import { Button } from "@/components/ui/button"
import { emitGameEvent } from "@/lib/gameAnalytics"

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "http://localhost:3001"
// emitGameEvent's `gameName` defaults to 'say-what-you-see' unless a caller
// explicitly overrides it — every call below must pass this.
const GAME_NAME = "prompt-debugger"

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) return resolve(true)
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function PromptDebuggerLanding() {
  const router = useRouter()
  const { user, isLoadingUser } = useUser()
  const { openModal } = useAuthModal()
  const { trial, ensureGuestToken, refetch } = usePromptDebuggerTrialSession(user)
  // Until BOTH the session (isLoadingUser) and the trial-status fetch
  // (trial.isLoading) resolve, `trial` is still the anonymous DEFAULT_STATE
  // (3 credits, level 1, nothing cleared) — real for a fresh guest, WRONG for
  // a logged-in player whose actual progress hasn't loaded yet. Gate the
  // stats/level UI on this so that placeholder state never flashes as if it
  // were real data.
  const isTrialLoading = isLoadingUser || trial.isLoading

  const [selectedLevel, setSelectedLevel] = useState(1)
  const [starting, setStarting] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)
  const [hasAutoSelected, setHasAutoSelected] = useState(false)
  const [currentStreak, setCurrentStreak] = useState<number | null>(null)

  useEffect(() => {
    if (trial.isLoading || hasAutoSelected) return
    // First load: jump straight to the next level to clear, otherwise default
    // to level 1 (browsing earlier unlocked levels is still allowed).
    setSelectedLevel(trial.unlockedLevel || 1)
    setHasAutoSelected(true)
  }, [trial.isLoading, trial.unlockedLevel, hasAutoSelected])

  useEffect(() => {
    if (!trial.isLoggedIn) {
      setCurrentStreak(null)
      return
    }
    fetchMyPromptDebuggerStats()
      .then((data) => setCurrentStreak(data.stats?.currentStreak ?? 0))
      .catch(() => setCurrentStreak(null))
  }, [trial.isLoggedIn])

  useEffect(() => {
    if (trial.unlockedLevel && selectedLevel > trial.unlockedLevel) {
      setSelectedLevel(trial.unlockedLevel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trial.unlockedLevel])

  const tierForLevel = (level: number): "easy" | "medium" | "hard" => {
    const templateLevel = ((level - 1) % 10) + 1
    return templateLevel <= 3 ? "easy" : templateLevel <= 7 ? "medium" : "hard"
  }
  const creditCost = trial.creditCosts[tierForLevel(selectedLevel)]
  // Distinct per-tier colors — the badge previously reused text-primary on a
  // primary-tinted card background, which was too low-contrast to read.
  const tierBadgeColor: Record<"easy" | "medium" | "hard", string> = {
    easy: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    medium: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    hard: "border-red-500/30 bg-red-500/10 text-red-300",
  }

  const handleStart = async () => {
    if (starting) return
    if (trial.gameCredits < creditCost && !trial.isPremium) {
      emitGameEvent("PAYWALL_SHOWN", { gameName: GAME_NAME, userId: user?.id, guestToken: trial.guestToken })
      emitGameEvent("TRIAL_EXHAUSTED", { gameName: GAME_NAME, userId: user?.id, guestToken: trial.guestToken })
      setShowPaywall(true)
      return
    }
    setStarting(true)
    try {
      const guestToken = await ensureGuestToken()
      const data = await startPromptDebuggerRound(selectedLevel, guestToken)
      emitGameEvent("GAME_STARTED", {
        gameName: GAME_NAME,
        userId: user?.id,
        guestToken,
        level: selectedLevel,
        tier: tierForLevel(selectedLevel),
        creditCost,
      })
      emitGameEvent("TRIAL_PLAY_CONSUMED", { gameName: GAME_NAME, userId: user?.id, guestToken })
      sessionStorage.setItem(
        "pdRound",
        JSON.stringify({ roundId: data.roundId, content: data.content, maxAttempts: data.maxAttempts, guestToken }),
      )
      router.push("/ai-games/prompt-debugger/play")
    } catch (err: any) {
      if (err.message === "TRIAL_EXHAUSTED") {
        emitGameEvent("TRIAL_EXHAUSTED", { gameName: GAME_NAME, userId: user?.id, guestToken: trial.guestToken })
        setShowPaywall(true)
      } else if (err.message === "LEVEL_LOCKED") {
        toast.error("That level is still locked.")
        refetch()
      } else {
        toast.error(err.message || "Failed to start round")
      }
    } finally {
      setStarting(false)
    }
  }

  const handlePlanSelect = async (planId: string, method: "razorpay" | "wallet") => {
    try {
      if (method === "wallet") {
        const res = await fetch(`${BACKEND_URL}/api/game/purchase/wallet`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planId, gameName: GAME_NAME }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) throw new Error(data.error || "Purchase failed")
        emitGameEvent("PLAN_PURCHASED", { gameName: GAME_NAME, userId: user?.id, planId, method: "wallet" })
        toast.success(`+${data.creditsAdded} credits added!`)
        setShowPaywall(false)
        refetch()
        return
      }

      emitGameEvent("PREMIUM_FLOW_INITIATED", { gameName: GAME_NAME, userId: user?.id, planId })

      const initRes = await fetch(`${BACKEND_URL}/api/game/purchase/init`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, gameName: GAME_NAME }),
      })
      const initData = await initRes.json()
      if (!initRes.ok || !initData.success) throw new Error(initData.error || "Failed to start payment")

      const loaded = await loadRazorpayScript()
      if (!loaded) throw new Error("Payment gateway failed to load")

      const rzp = new (window as any).Razorpay({
        key: initData.keyId,
        amount: initData.amount,
        currency: initData.currency,
        order_id: initData.razorpayOrderId,
        name: "RentPrompts",
        description: initData.planLabel,
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch(`${BACKEND_URL}/api/game/purchase/verify`, {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                planId,
                gameName: GAME_NAME,
              }),
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) throw new Error(verifyData.error || "Payment verification failed")
            emitGameEvent("PLAN_PURCHASED", { gameName: GAME_NAME, userId: user?.id, planId, method: "razorpay" })
            toast.success(`+${verifyData.creditsAdded} credits added!`)
            setShowPaywall(false)
            refetch()
          } catch (err: any) {
            toast.error(err.message || "Payment verification failed")
          }
        },
        theme: { color: "#6366f1" },
      })
      rzp.open()
    } catch (err: any) {
      toast.error(err.message || "Payment failed")
    }
  }

  const handleGuestPlanSelect = async (planId: string, email: string) => {
    const guestToken = await ensureGuestToken()
    emitGameEvent("GUEST_CHECKOUT_INITIATED", { gameName: GAME_NAME, guestToken, planId, email })
    const initRes = await fetch(`${BACKEND_URL}/api/game/purchase/guest-init`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, gameName: GAME_NAME, email, guestToken }),
    })
    const initData = await initRes.json()
    if (!initRes.ok || !initData.success) throw new Error(initData.error || "Failed to start payment")

    const loaded = await loadRazorpayScript()
    if (!loaded) throw new Error("Payment gateway failed to load")

    await new Promise<void>((resolve, reject) => {
      const rzp = new (window as any).Razorpay({
        key: initData.keyId,
        amount: initData.amount,
        currency: initData.currency,
        order_id: initData.razorpayOrderId,
        name: "RentPrompts",
        description: initData.planLabel,
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch(`${BACKEND_URL}/api/game/purchase/guest-verify`, {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                planId,
                gameName: GAME_NAME,
                email,
                guestToken,
              }),
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) throw new Error(verifyData.error || "Payment verification failed")
            emitGameEvent("GUEST_CHECKOUT_COMPLETED", { gameName: GAME_NAME, guestToken, planId, email })
            toast.success("Account created! Credits added.")
            setShowPaywall(false)
            refetch()
            resolve()
          } catch (err: any) {
            reject(err)
          }
        },
        modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
        theme: { color: "#6366f1" },
      })
      rzp.open()
    })
  }

  return (
    <div className="min-h-screen bg-background px-4 pb-20 pt-24 text-foreground">
      <div className="mx-auto max-w-5xl">
        {/* Header: back link + compact stat pills */}
        <div className="mb-6 flex items-center justify-between gap-3">
          <BackButton label="Games" fallbackUrl="/ai-games" file="ai-games" />
          <div className="flex items-center gap-2">
            {isTrialLoading ? (
              <div className="h-8 w-40 animate-pulse rounded-full bg-secondary" />
            ) : (
              <>
                {trial.isLoggedIn && !!currentStreak && (
                  <div className="flex items-center gap-1.5 rounded-full border border-status-warning/30 bg-status-warning/10 px-3 py-1.5 text-xs font-bold text-status-warning">
                    <Flame className="h-3.5 w-3.5" />
                    {currentStreak}-day streak
                  </div>
                )}
                <button
                  onClick={() => setShowPaywall(true)}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-secondary"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  {trial.gameCredits} credit{trial.gameCredits === 1 ? "" : "s"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="mb-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/30">
              <Bug className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-black tracking-tight text-foreground md:text-5xl">Prompt Debugger</h1>
          </div>
          {!isTrialLoading && (
            <p className="mt-2 text-sm text-muted-foreground">
              Level {trial.unlockedLevel <= 23 ? `${trial.unlockedLevel} / 23` : trial.unlockedLevel}
              {trial.unlockedLevel > 23 && <span className="ml-1 font-semibold text-primary">· Endless</span>}
            </p>
          )}
        </div>

        {isTrialLoading ? (
          <div className="rounded-3xl border border-border bg-card p-4 md:p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr] lg:items-center">
              {/* Path skeleton */}
              <div className="min-w-0">
                <div className="h-3 w-20 animate-pulse rounded bg-secondary" />
                <div className="mt-4 flex gap-3 overflow-hidden">
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="h-13 w-13 flex-shrink-0 animate-pulse rounded-full border border-border bg-secondary" style={{ width: 52, height: 52 }} />
                  ))}
                </div>
              </div>

              {/* Selected level card skeleton */}
              <div className="rounded-2xl border border-border/60 bg-secondary/30 p-4 md:p-6">
                <div className="h-3 w-40 animate-pulse rounded bg-secondary" />
                <div className="mt-3 h-5 w-64 max-w-full animate-pulse rounded bg-secondary" />
                <div className="mt-8 h-14 w-full animate-pulse rounded-2xl bg-secondary" />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-4 md:p-6">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[3fr_2fr]">
              {/* Path */}
              <div className="min-w-0">
                <PromptDebuggerLevelBar
                  unlockedLevel={trial.unlockedLevel}
                  selectedLevel={selectedLevel}
                  onSelect={setSelectedLevel}
                />
              </div>

              {/* Selected level card */}
              <motion.div
                key={selectedLevel}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-border/60 bg-secondary/30 p-4 md:p-6"
              >
                <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Level {selectedLevel} · {getLevelLabel(selectedLevel)}
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${tierBadgeColor[tierForLevel(selectedLevel)]}`}>
                    {tierForLevel(selectedLevel) === "easy" ? "Easy" : tierForLevel(selectedLevel) === "medium" ? "Medium" : "Hard"} · {creditCost} credit{creditCost === 1 ? "" : "s"}
                  </span>
                </div>
                <p className="text-lg text-foreground/90">{getLevelSkill(selectedLevel)}</p>

                <Button
                  onClick={handleStart}
                  disabled={starting}
                  size="lg"
                  className="mt-6 w-full gap-2 rounded-2xl text-base font-bold shadow-lg shadow-primary/25"
                >
                  {starting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Starting...
                    </>
                  ) : (
                    `Start Level ${selectedLevel}`
                  )}
                </Button>

                {!trial.isLoggedIn && (
                  <button
                    onClick={() => openModal("signup")}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Flame className="h-3 w-3" />
                    <span>
                      <span className="font-semibold text-primary underline underline-offset-2">Sign up</span> to save your progress and climb the leaderboard
                    </span>
                  </button>
                )}
              </motion.div>
            </div>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-border bg-card/50 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Trophy className="h-4 w-4 text-status-warning" />
            How to play
          </div>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <li>1. Read the mission and inspect the broken prompt or challenge.</li>
            <li>2. Fix it, answer it, or arrange it — depending on the challenge type.</li>
            <li>3. Get scored instantly, or by AI for rewrite challenges.</li>
            <li>4. Score 75+ once to unlock the next level.</li>
          </ul>
        </div>
      </div>

      <GamePaywallModal
        isVisible={showPaywall}
        peakScore={0}
        playsUsed={0}
        isLoggedIn={trial.isLoggedIn}
        userId={user?.id}
        guestToken={trial.guestToken}
        coinBalance={trial.coinBalance}
        plans={trial.plans as DynamicPlan[]}
        onClose={() => setShowPaywall(false)}
        onLeave={() => {
          emitGameEvent("SESSION_ABANDONED", { gameName: GAME_NAME, userId: user?.id, guestToken: trial.guestToken })
          setShowPaywall(false)
        }}
        onSignup={() => {
          setShowPaywall(false)
          openModal("signup")
        }}
        onSignin={() => {
          setShowPaywall(false)
          openModal("signin")
        }}
        onPlanSelect={handlePlanSelect}
        onGuestPlanSelect={handleGuestPlanSelect}
      />
    </div>
  )
}
