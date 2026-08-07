"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { ArrowRight, Brain, CheckCircle2, Lightbulb, RotateCcw, Sparkles, Target } from "lucide-react"

import { useUser } from "@/app/context/UserContext"
import { useAuthModal } from "@/components/Auth/AuthModal"
import ScoreReveal from "@/components/game/ScoreReveal"
import CoinRain from "@/components/game/CoinRain"
import RankBadge from "@/components/game/RankBadge"
import { BackButton } from "@/components/ui/helper/backbutton"
import { Button } from "@/components/ui/button"
import { startPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import { getLevelLabel, CURRICULUM_LENGTH, type RubricScores } from "@/types/promptDebugger"

// Same guest-identity key usePromptDebuggerTrialSession uses — read directly
// here since the result page doesn't otherwise need the full trial hook.
const LS_TOKEN_KEY = "rp_guest_token"

interface PdResult {
  level: number
  challengeType: string
  task: string
  lesson: string
  badOutputExample?: string
  totalScore: number
  roundScore?: number
  coinsEarned: number
  newStreak: number
  newRank: string
  unlockedLevel: number
  gameCompleted?: boolean
  newTotalCoins: number
  isGuestRound: boolean
  feedback?: string
  improvedOutput?: string
  selfTags?: string[]
  detectedTags?: string[]
  selfAwarenessScore?: number
  scores?: RubricScores
  correct?: boolean
  explanation?: string
}

const SCORE_LABELS: { key: keyof RubricScores; label: string }[] = [
  { key: "clarity", label: "Clarity" },
  { key: "context", label: "Context" },
  { key: "specificity", label: "Specificity" },
  { key: "constraints", label: "Constraints" },
  { key: "outputFormat", label: "Output Format" },
]

function gradeFromScore(score: number): string {
  if (score >= 90) return "perfect"
  if (score >= 75) return "excellent"
  if (score >= 60) return "good"
  if (score >= 40) return "try_harder"
  return "no_match"
}

function getScoreTone(score: number) {
  if (score >= 80) {
    return {
      badge: "Excellent repair",
      border: "border-status-success/30",
      glow: "from-status-success/18 via-status-success/10 to-transparent",
      text: "text-status-success",
    }
  }
  if (score >= 60) {
    return {
      badge: "Strong attempt",
      border: "border-cyan-500/30",
      glow: "from-cyan-500/16 via-blue-500/10 to-transparent",
      text: "text-cyan-300",
    }
  }
  if (score >= 40) {
    return {
      badge: "Partial fix",
      border: "border-status-warning/30",
      glow: "from-status-warning/16 via-status-warning/10 to-transparent",
      text: "text-status-warning",
    }
  }
  return {
    badge: "Needs another pass",
    border: "border-status-danger/30",
    glow: "from-status-danger/16 via-status-danger/10 to-transparent",
    text: "text-status-danger",
  }
}

function SectionCard({
  title,
  icon,
  children,
  className = "",
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`rounded-3xl border border-border bg-card p-5 ${className}`}>
      <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-primary/90">
        {icon}
        <span>{title}</span>
      </div>
      {children}
    </div>
  )
}

// Mirrors SayWhatYouSee's AutoStartCountdown — a brief "Get Ready!" 3-2-1
// beat while the next round is fetched in the background, instead of a bare
// spinner. Purely cosmetic timing: navigation fires as soon as the round is
// ready, whichever count it lands on.
function NextChallengeCountdown() {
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 text-foreground">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary animate-pulse">Get Ready!</p>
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
      <p className="text-xs text-muted-foreground mt-2">Loading your next challenge...</p>
    </div>
  )
}

export default function PromptDebuggerResultPage() {
  const router = useRouter()
  const { user } = useUser()
  const { openModal } = useAuthModal()
  const [result, setResult] = useState<PdResult | null>(null)
  const [showCoinRain, setShowCoinRain] = useState(false)
  const [startingNext, setStartingNext] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem("pdResult")
    if (!raw) {
      router.replace("/ai-games/prompt-debugger")
      return
    }
    setResult(JSON.parse(raw))
  }, [router])

  // "Next Challenge" / "Play Again" used to just drop the player back on the
  // landing page, forcing an extra click to start the round they clearly
  // already want — start it directly and jump straight into /play instead.
  const handleContinue = async () => {
    if (!result || startingNext) return
    const targetLevel = result.unlockedLevel > result.level ? result.unlockedLevel : result.level
    setStartingNext(true)
    try {
      const guestToken = user ? null : typeof window !== "undefined" ? localStorage.getItem(LS_TOKEN_KEY) : null
      const data = await startPromptDebuggerRound(targetLevel, guestToken)
      sessionStorage.removeItem("pdResult")
      sessionStorage.setItem(
        "pdRound",
        JSON.stringify({ roundId: data.roundId, content: data.content, maxAttempts: data.maxAttempts, guestToken }),
      )
      router.push("/ai-games/prompt-debugger/play")
    } catch (err: any) {
      sessionStorage.removeItem("pdResult")
      if (err.message === "TRIAL_EXHAUSTED") {
        toast.error("You're out of credits.")
      } else if (err.message === "LEVEL_LOCKED") {
        toast.error("That level is still locked.")
      } else {
        toast.error(err.message || "Failed to start next round")
      }
      router.push("/ai-games/prompt-debugger")
      setStartingNext(false)
    }
    // No reset on the success path — we navigate away entirely, so the
    // countdown should stay up until the route change actually happens
    // instead of snapping back to the result page for one frame.
  }

  if (startingNext) {
    return <NextChallengeCountdown />
  }

  if (!result) {
    return (
      <div className="min-h-screen overflow-hidden bg-background px-4 pb-20 pt-24 text-foreground">
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-6 h-8 w-24 animate-pulse rounded bg-secondary" />
          <div className="rounded-[32px] border border-border bg-card p-5 md:p-7">
            <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
              <div className="space-y-4">
                <div className="h-72 w-full animate-pulse rounded-[28px] border border-border bg-secondary" />
                <div className="h-40 w-full animate-pulse rounded-3xl border border-border bg-secondary" />
                <div className="flex gap-3">
                  <div className="h-12 flex-1 animate-pulse rounded-2xl bg-secondary" />
                  <div className="h-12 flex-1 animate-pulse rounded-2xl bg-secondary" />
                </div>
              </div>
              <div className="space-y-5">
                <div className="h-6 w-40 animate-pulse rounded-full bg-secondary" />
                <div className="h-28 w-full animate-pulse rounded-3xl border border-border bg-secondary" />
                <div className="h-32 w-full animate-pulse rounded-3xl border border-border bg-secondary" />
                <div className="h-24 w-full animate-pulse rounded-3xl border border-border bg-secondary" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const leveledUp = result.unlockedLevel > result.level
  const displayedScore = result.roundScore ?? result.totalScore
  const tone = getScoreTone(displayedScore)
  const hasTechniqueData = Boolean(result.selfTags || result.detectedTags || result.selfAwarenessScore !== undefined)

  return (
    <div className="min-h-screen overflow-hidden bg-background px-4 pb-20 pt-24 text-foreground">
      <CoinRain active={showCoinRain} coins={result.coinsEarned} />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-24 h-64 w-64 -translate-x-1/2 rounded-full bg-violet-600/14 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <BackButton fallbackUrl="/ai-games/prompt-debugger" />
          <div className="flex gap-3">
            <button
              onClick={() => router.push("/ai-games/prompt-debugger")}
              className="rounded-2xl border border-border bg-secondary/60 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Back to Levels
            </button>
            <Button onClick={handleContinue} className="gap-2 rounded-2xl font-bold">
              {leveledUp ? (
                <>
                  <ArrowRight className="h-4 w-4" />
                  Next Challenge
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </>
              )}
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="!p-0 !m-0 rounded-2xl bg-card shadow-lg md:rounded-[32px]"
        >
          <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
            <div className="space-y-4">
              <div className={`relative overflow-hidden rounded-2xl border ${tone.border} bg-card p-5 md:rounded-[28px]`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${tone.glow}`} />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary/80">
                        Prompt Debugger Result
                      </p>
                      <h1 className="mt-2 text-2xl font-black text-foreground">Level {result.level} cleared review</h1>
                    </div>
                    <span className={`rounded-full border border-border bg-secondary px-3 py-1 text-xs font-semibold ${tone.text}`}>
                      {tone.badge}
                    </span>
                  </div>

                  <div className="mt-4 rounded-2xl border border-border bg-background/50 px-4 py-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-muted-foreground">Mission</p>
                    <p className="mt-2 text-sm leading-6 text-foreground/85">{result.task}</p>
                  </div>

                  <div className="mt-5 flex justify-center">
                    <ScoreReveal
                      score={displayedScore}
                      grade={gradeFromScore(displayedScore)}
                      onComplete={() => {
                        if (displayedScore >= 80) setShowCoinRain(true)
                        if (result.coinsEarned > 0) {
                          toast.success(`+${result.coinsEarned} Joule${result.coinsEarned === 1 ? "" : "s"} earned!`)
                        }
                      }}
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-2xl border border-border/60 bg-secondary/60 px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Joules</p>
                      <p className="mt-2 text-2xl font-black text-amber-300">+{result.coinsEarned}</p>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-secondary/60 px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Streak</p>
                      <p className="mt-2 text-2xl font-black text-orange-300">{result.newStreak}</p>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-secondary/60 px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Rank</p>
                      <div className="mt-2 flex justify-center">
                        <RankBadge rank={result.newRank as any} size="sm" />
                      </div>
                    </div>
                  </div>

                  {result.gameCompleted ? (
                    <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100/90">
                      <p>
                        All {CURRICULUM_LENGTH} core levels completed! Endless mode is now unlocked — new, harder
                        challenges keep generating as you climb past level {CURRICULUM_LENGTH}.
                      </p>
                      <Button onClick={handleContinue} disabled={startingNext} size="sm" className="mt-3 w-full gap-2 rounded-xl font-bold">
                        <ArrowRight className="h-4 w-4" />
                        Next Challenge
                      </Button>
                    </div>
                  ) : leveledUp ? (
                    <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100/90">
                      <p>Level {result.unlockedLevel} unlocked. You are ready for the next challenge.</p>
                      <Button onClick={handleContinue} disabled={startingNext} size="sm" className="mt-3 w-full gap-2 rounded-xl font-bold">
                        <ArrowRight className="h-4 w-4" />
                        Next Challenge
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-border bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">
                      This level stays available, so you can replay it and tighten the same skill.
                    </div>
                  )}
                </div>
              </div>

              {result.scores && (
                <SectionCard title="Score Breakdown" icon={<Target className="h-4 w-4" />}>
                  <div className="grid gap-3">
                    {SCORE_LABELS.map(({ key, label }) => (
                      <div key={key} className="rounded-2xl border border-border bg-secondary/60 p-4">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-bold text-foreground">{result.scores?.[key] ?? 0}/20</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-border">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${((result.scores?.[key] ?? 0) / 20) * 100}%` }}
                            transition={{ duration: 0.45, delay: 0.08 }}
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              )}

            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Level {result.level}
                </span>
                <span className="rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {getLevelLabel(result.level)}
                </span>
              </div>

              <SectionCard title="Coach Feedback" icon={<Sparkles className="h-4 w-4" />}>
                <p className="text-base leading-7 text-foreground/88">{result.feedback || result.explanation || "No feedback available for this round."}</p>
              </SectionCard>

              {hasTechniqueData && (
                <SectionCard title="Technique Check" icon={<Brain className="h-4 w-4" />}>
                  <div className="grid gap-4 lg:grid-cols-[1fr_1fr_140px]">
                    <div className="rounded-2xl border border-border bg-secondary/60 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-muted-foreground">You selected</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {result.selfTags?.length ? (
                          result.selfTags.map((tag) => (
                            <span key={tag} className="rounded-full border border-violet-500/25 bg-violet-500/12 px-3 py-1 text-xs font-medium text-violet-200">
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">No techniques selected</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border bg-secondary/60 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-muted-foreground">AI detected</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {result.detectedTags?.length ? (
                          result.detectedTags.map((tag) => (
                            <span key={tag} className="rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">No clear techniques detected</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border bg-gradient-to-b from-primary/10 to-transparent p-4 text-center">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-muted-foreground">Match</p>
                      <p className="mt-4 text-3xl font-black text-foreground">{result.selfAwarenessScore ?? 0}%</p>
                      <p className="mt-1 text-xs text-muted-foreground">self-awareness</p>
                    </div>
                  </div>
                </SectionCard>
              )}

              {result.improvedOutput && result.badOutputExample && (
                <SectionCard title="Before And After" icon={<CheckCircle2 className="h-4 w-4" />}>
                  <div className="grid gap-4 xl:grid-cols-2">
                    <div className="rounded-[24px] border border-rose-500/18 bg-rose-500/[0.05] p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-rose-300">Before</p>
                      <p className="mt-3 text-[15px] leading-7 text-foreground/72">{result.badOutputExample}</p>
                    </div>
                    <div className="rounded-[24px] border border-emerald-500/18 bg-emerald-500/[0.05] p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-300">After</p>
                      <p className="mt-3 text-[15px] leading-7 text-foreground/92">{result.improvedOutput}</p>
                    </div>
                  </div>
                </SectionCard>
              )}

              <SectionCard title="Lesson To Keep" icon={<Lightbulb className="h-4 w-4" />}>
                <p className="text-base leading-7 text-foreground/80">{result.lesson}</p>
              </SectionCard>

              {result.isGuestRound && (
                <div className="rounded-3xl border border-border bg-secondary/60 px-5 py-4 text-sm text-muted-foreground">
                  Playing as a guest.{" "}
                  <button
                    onClick={() => openModal("signup")}
                    className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                  >
                    Sign up
                  </button>{" "}
                  if you want this progress, streak, and rewards to stay attached to your account.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
