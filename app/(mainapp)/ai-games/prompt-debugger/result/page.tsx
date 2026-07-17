"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { ArrowRight, Brain, CheckCircle2, Lightbulb, RotateCcw, Sparkles, Target } from "lucide-react"

import { useUser } from "@/app/context/UserContext"
import ScoreReveal from "@/components/game/ScoreReveal"
import CoinRain from "@/components/game/CoinRain"
import RankBadge from "@/components/game/RankBadge"
import { BackButton } from "@/components/ui/helper/backbutton"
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
      border: "border-emerald-500/30",
      glow: "from-emerald-500/18 via-teal-500/10 to-transparent",
      text: "text-emerald-300",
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
      border: "border-amber-500/30",
      glow: "from-amber-500/16 via-orange-500/10 to-transparent",
      text: "text-amber-300",
    }
  }
  return {
    badge: "Needs another pass",
    border: "border-rose-500/30",
    glow: "from-rose-500/16 via-red-500/10 to-transparent",
    text: "text-rose-300",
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
    <div className={`rounded-3xl border border-white/10 bg-[#0f0a1a]/95 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] ${className}`}>
      <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-violet-300/90">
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
      <p className="text-xs text-white/40 mt-2">Loading your next challenge...</p>
    </div>
  )
}

export default function PromptDebuggerResultPage() {
  const router = useRouter()
  const { user } = useUser()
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
          <div className="mb-6 h-8 w-24 animate-pulse rounded bg-white/10" />
          <div className="rounded-[32px] border border-white/10 bg-[#0a0613]/95 p-5 md:p-7">
            <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
              <div className="space-y-4">
                <div className="h-72 w-full animate-pulse rounded-[28px] border border-white/10 bg-[#120b21]" />
                <div className="h-40 w-full animate-pulse rounded-3xl border border-white/10 bg-[#0f0a1a]/95" />
                <div className="flex gap-3">
                  <div className="h-12 flex-1 animate-pulse rounded-2xl bg-white/10" />
                  <div className="h-12 flex-1 animate-pulse rounded-2xl bg-white/10" />
                </div>
              </div>
              <div className="space-y-5">
                <div className="h-6 w-40 animate-pulse rounded-full bg-white/10" />
                <div className="h-28 w-full animate-pulse rounded-3xl border border-white/10 bg-[#0f0a1a]/95" />
                <div className="h-32 w-full animate-pulse rounded-3xl border border-white/10 bg-[#0f0a1a]/95" />
                <div className="h-24 w-full animate-pulse rounded-3xl border border-white/10 bg-[#0f0a1a]/95" />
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
        <div className="mb-6">
          <BackButton fallbackUrl="/ai-games/prompt-debugger" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[32px] border border-white/10 bg-[#0a0613]/95 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.35)] md:p-7"
        >
          <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
            <div className="space-y-4">
              <div className={`relative overflow-hidden rounded-[28px] border ${tone.border} bg-[#120b21] p-5`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${tone.glow}`} />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-violet-300/80">
                        Prompt Debugger Result
                      </p>
                      <h1 className="mt-2 text-2xl font-black text-white">Level {result.level} cleared review</h1>
                    </div>
                    <span className={`rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold ${tone.text}`}>
                      {tone.badge}
                    </span>
                  </div>

                  <div className="mt-4 rounded-2xl border border-white/10 bg-black/15 px-4 py-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/45">Mission</p>
                    <p className="mt-2 text-sm leading-6 text-white/85">{result.task}</p>
                  </div>

                  <div className="mt-5 flex justify-center">
                    <ScoreReveal
                      score={displayedScore}
                      grade={gradeFromScore(displayedScore)}
                      onComplete={() => setShowCoinRain(true)}
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/40">Joules</p>
                      <p className="mt-2 text-2xl font-black text-amber-300">+{result.coinsEarned}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/40">Streak</p>
                      <p className="mt-2 text-2xl font-black text-orange-300">{result.newStreak}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/40">Rank</p>
                      <div className="mt-2 flex justify-center">
                        <RankBadge rank={result.newRank as any} size="sm" />
                      </div>
                    </div>
                  </div>

                  {result.gameCompleted ? (
                    <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100/90">
                      All {CURRICULUM_LENGTH} core levels completed! Endless mode is now unlocked — new, harder
                      challenges keep generating as you climb past level {CURRICULUM_LENGTH}.
                    </div>
                  ) : leveledUp ? (
                    <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100/90">
                      Level {result.unlockedLevel} unlocked. You are ready for the next challenge.
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/70">
                      This level stays available, so you can replay it and tighten the same skill.
                    </div>
                  )}
                </div>
              </div>

              {result.scores && (
                <SectionCard title="Score Breakdown" icon={<Target className="h-4 w-4" />}>
                  <div className="grid gap-3">
                    {SCORE_LABELS.map(({ key, label }) => (
                      <div key={key} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-white/75">{label}</span>
                          <span className="font-bold text-white">{result.scores?.[key] ?? 0}/20</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-white/8">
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

              <div className="flex gap-3">
                <button
                  onClick={() => router.push("/ai-games/prompt-debugger")}
                  className="flex-1 rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.06]"
                >
                  Back to Levels
                </button>
                <button
                  onClick={handleContinue}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/25 transition-opacity hover:opacity-90"
                >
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
                </button>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                  Level {result.level}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/65">
                  {getLevelLabel(result.level)}
                </span>
              </div>

              <SectionCard title="Coach Feedback" icon={<Sparkles className="h-4 w-4" />}>
                <p className="text-base leading-7 text-white/88">{result.feedback || result.explanation || "No feedback available for this round."}</p>
              </SectionCard>

              {hasTechniqueData && (
                <SectionCard title="Technique Check" icon={<Brain className="h-4 w-4" />}>
                  <div className="grid gap-4 lg:grid-cols-[1fr_1fr_140px]">
                    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">You selected</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {result.selfTags?.length ? (
                          result.selfTags.map((tag) => (
                            <span key={tag} className="rounded-full border border-violet-500/25 bg-violet-500/12 px-3 py-1 text-xs font-medium text-violet-200">
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-white/55">No techniques selected</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">AI detected</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {result.detectedTags?.length ? (
                          result.detectedTags.map((tag) => (
                            <span key={tag} className="rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-white/55">No clear techniques detected</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/8 bg-gradient-to-b from-violet-500/10 to-transparent p-4 text-center">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">Match</p>
                      <p className="mt-4 text-3xl font-black text-white">{result.selfAwarenessScore ?? 0}%</p>
                      <p className="mt-1 text-xs text-white/50">self-awareness</p>
                    </div>
                  </div>
                </SectionCard>
              )}

              {result.improvedOutput && result.badOutputExample && (
                <SectionCard title="Before And After" icon={<CheckCircle2 className="h-4 w-4" />}>
                  <div className="grid gap-4 xl:grid-cols-2">
                    <div className="rounded-[24px] border border-rose-500/18 bg-rose-500/[0.05] p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-rose-300">Before</p>
                      <p className="mt-3 text-[15px] leading-7 text-white/72">{result.badOutputExample}</p>
                    </div>
                    <div className="rounded-[24px] border border-emerald-500/18 bg-emerald-500/[0.05] p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-300">After</p>
                      <p className="mt-3 text-[15px] leading-7 text-white/92">{result.improvedOutput}</p>
                    </div>
                  </div>
                </SectionCard>
              )}

              <SectionCard title="Lesson To Keep" icon={<Lightbulb className="h-4 w-4" />}>
                <p className="text-base leading-7 text-white/80">{result.lesson}</p>
              </SectionCard>

              {result.isGuestRound && (
                <div className="rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm text-white/60">
                  Playing as a guest. Sign up if you want this progress, streak, and rewards to stay attached to your account.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
