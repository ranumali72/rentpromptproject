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
import TrialProgressDots from "@/components/game/TrialProgressDots"
import GamePaywallModal, { type DynamicPlan } from "@/components/game/GamePaywallModal"
import { BackButton } from "@/components/ui/helper/backbutton"

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "http://localhost:3001"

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

  const handleStart = async () => {
    if (starting) return
    if (trial.gameCredits < creditCost && !trial.isPremium) {
      setShowPaywall(true)
      return
    }
    setStarting(true)
    try {
      const guestToken = await ensureGuestToken()
      const data = await startPromptDebuggerRound(selectedLevel, guestToken)
      sessionStorage.setItem(
        "pdRound",
        JSON.stringify({ roundId: data.roundId, content: data.content, maxAttempts: data.maxAttempts, guestToken }),
      )
      router.push("/ai-games/prompt-debugger/play")
    } catch (err: any) {
      if (err.message === "TRIAL_EXHAUSTED") {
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
          body: JSON.stringify({ planId, gameName: "prompt-debugger" }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) throw new Error(data.error || "Purchase failed")
        toast.success(`+${data.creditsAdded} credits added!`)
        setShowPaywall(false)
        refetch()
        return
      }

      const initRes = await fetch(`${BACKEND_URL}/api/game/purchase/init`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, gameName: "prompt-debugger" }),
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
                gameName: "prompt-debugger",
              }),
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) throw new Error(verifyData.error || "Payment verification failed")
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
    const initRes = await fetch(`${BACKEND_URL}/api/game/purchase/guest-init`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, gameName: "prompt-debugger", email, guestToken }),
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
                gameName: "prompt-debugger",
                email,
                guestToken,
              }),
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) throw new Error(verifyData.error || "Payment verification failed")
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
        <div className="mb-4">
          <BackButton fallbackUrl="/ai-games" />
        </div>

        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg">
              <Bug className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-4xl font-black tracking-tight text-foreground md:text-5xl">Prompt Debugger</h1>
          </div>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Learn AI prompting from scratch — 20 core levels, each teaching one real skill, from your very first
            prompt to advanced prompt engineering. Clear them all and endless mode keeps the challenges coming.
          </p>
        </div>

        {isTrialLoading ? (
          <>
            {/* Stats row skeleton */}
            <div className="mb-6 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-[#0b1121] p-4">
              {["Streak", "Level", "Credits"].map((label, i) => (
                <div
                  key={label}
                  className={`text-center ${i === 1 ? "border-x border-white/10" : ""}`}
                >
                  <p className="text-[10px] uppercase tracking-wider text-white/40">{label}</p>
                  <div className="mx-auto mt-2 h-5 w-10 animate-pulse rounded bg-white/10" />
                </div>
              ))}
            </div>

            {/* Level bar skeleton */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className="h-[64px] min-w-[92px] flex-shrink-0 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
                />
              ))}
            </div>

            {/* Selected level card skeleton */}
            <div className="mt-6 rounded-3xl border border-white/10 bg-[#0a0515] p-6 md:p-8">
              <div className="h-3 w-40 animate-pulse rounded bg-white/10" />
              <div className="mt-3 h-5 w-64 max-w-full animate-pulse rounded bg-white/10" />
              <div className="mt-8 h-2 w-full animate-pulse rounded bg-white/10" />
              <div className="mt-6 h-14 w-full animate-pulse rounded-2xl bg-white/10" />
            </div>
          </>
        ) : (
          <>
            {/* Stats row */}
            <div className="mb-6 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-[#0b1121] p-4">
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-wider text-white/40">Streak</p>
                <p className="mt-1 flex items-center justify-center gap-1 text-lg font-black text-white">
                  {trial.isLoggedIn ? (
                    <>
                      {currentStreak ?? "—"}
                      {!!currentStreak && <Flame className="h-4 w-4 text-orange-400" />}
                    </>
                  ) : (
                    "—"
                  )}
                </p>
              </div>
              <div className="text-center border-x border-white/10">
                <p className="text-[10px] uppercase tracking-wider text-white/40">Level</p>
                <p className="mt-1 text-lg font-black text-white">
                  {trial.unlockedLevel <= 20 ? `${trial.unlockedLevel} / 20` : trial.unlockedLevel}
                </p>
                {trial.unlockedLevel > 20 && (
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-violet-400">Endless</p>
                )}
              </div>
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-wider text-white/40">Credits</p>
                <p className="mt-1 text-lg font-black text-white">{trial.gameCredits}</p>
              </div>
            </div>

            {/* Level bar */}
            <PromptDebuggerLevelBar
              unlockedLevel={trial.unlockedLevel}
              selectedLevel={selectedLevel}
              onSelect={setSelectedLevel}
            />

            {/* Selected level card */}
            <motion.div
              key={selectedLevel}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-3xl border border-white/10 bg-[#0a0515] p-6 md:p-8"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-400">
                <Sparkles className="h-3.5 w-3.5" />
                Level {selectedLevel} · {getLevelLabel(selectedLevel)}
              </div>
              <p className="mt-2 text-lg text-white/90">{getLevelSkill(selectedLevel)}</p>

              <div className="mt-6">
                <TrialProgressDots
                  gameCredits={trial.gameCredits}
                  creditCosts={trial.creditCosts}
                  initialFreeGames={5}
                  isLoggedIn={trial.isLoggedIn}
                  isPremium={trial.isPremium}
                  onGetMore={() => setShowPaywall(true)}
                  flatCreditCost={creditCost}
                />
              </div>

              <button
                onClick={handleStart}
                disabled={starting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 py-4 font-bold text-white shadow-lg shadow-violet-900/30 transition-all hover:opacity-90 disabled:opacity-60"
              >
                {starting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Starting...
                  </>
                ) : (
                  <>
                    Start Level {selectedLevel} · {creditCost} {creditCost === 1 ? "credit" : "credits"}
                  </>
                )}
              </button>

              {!trial.isLoggedIn && (
                <button
                  onClick={() => openModal("signup")}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 text-xs text-white/50 hover:text-white/80 transition-colors"
                >
                  <Flame className="h-3 w-3" />
                  Sign up to save your progress and climb the leaderboard
                </button>
              )}
            </motion.div>
          </>
        )}

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Trophy className="h-4 w-4 text-amber-400" />
            How to play
          </h3>
          <ul className="space-y-1.5 text-sm text-white/60">
            <li>1. Read the mission and inspect the broken prompt or challenge.</li>
            <li>2. Fix it, answer it, or arrange it — depending on the challenge type.</li>
            <li>3. Get scored instantly, or by AI for rewrite challenges.</li>
            <li>4. Earn Joules and score 75+ once to unlock the next level.</li>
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
        onLeave={() => setShowPaywall(false)}
        onSignup={() => openModal("signup")}
        onSignin={() => openModal("signin")}
        onPlanSelect={handlePlanSelect}
        onGuestPlanSelect={handleGuestPlanSelect}
      />
    </div>
  )
}
