"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Lightbulb } from "lucide-react"

import ScoreReveal from "@/components/game/ScoreReveal"
import CoinRain from "@/components/game/CoinRain"
import RankBadge from "@/components/game/RankBadge"
import { getLevelLabel, MAX_DESIGNED_LEVEL } from "@/types/promptDebugger"

interface PdResult {
  level: number
  challengeType: string
  task: string
  lesson: string
  badOutputExample?: string
  totalScore: number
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
  correct?: boolean
  explanation?: string
}

function gradeFromScore(score: number): string {
  if (score >= 90) return "perfect"
  if (score >= 75) return "excellent"
  if (score >= 60) return "good"
  if (score >= 40) return "try_harder"
  return "no_match"
}

export default function PromptDebuggerResultPage() {
  const router = useRouter()
  const [result, setResult] = useState<PdResult | null>(null)
  const [showCoinRain, setShowCoinRain] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem("pdResult")
    if (!raw) {
      router.replace("/ai-games/prompt-debugger")
      return
    }
    setResult(JSON.parse(raw))
  }, [router])

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const leveledUp = result.unlockedLevel > result.level

  return (
    <div className="min-h-screen bg-background px-4 pb-20 pt-24 text-foreground">
      <CoinRain active={showCoinRain} coins={result.coinsEarned} />
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
            Level {result.level} ? {getLevelLabel(result.level)}
          </p>
        </div>

        <div className="flex flex-col items-center gap-6 rounded-3xl border border-white/10 bg-[#0a0515] p-8">
          <ScoreReveal
            score={result.totalScore}
            grade={gradeFromScore(result.totalScore)}
            onComplete={() => setShowCoinRain(true)}
          />

          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider text-white/40">Joules earned</p>
              <p className="text-xl font-black text-amber-400">+{result.coinsEarned}</p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider text-white/40">Streak</p>
              <p className="text-xl font-black text-orange-400">{result.newStreak} ??</p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <RankBadge rank={result.newRank as any} size="sm" />
          </div>

          {result.feedback && (
            <div className="w-full rounded-xl border-l-4 border-violet-500 bg-white/[0.03] p-4 text-sm text-white/80">
              {result.feedback}
            </div>
          )}

          {result.improvedOutput && result.badOutputExample && (
            <div className="grid w-full gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-4">
                <h3 className="mb-2 text-xs font-bold uppercase text-red-300">Before</h3>
                <p className="text-sm text-white/60">{result.badOutputExample}</p>
              </div>
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                <h3 className="mb-2 text-xs font-bold uppercase text-emerald-300">After</h3>
                <p className="text-sm text-white/90">{result.improvedOutput}</p>
              </div>
            </div>
          )}

          {(result.selfTags || result.detectedTags || result.selfAwarenessScore !== undefined) && (
            <div className="w-full rounded-2xl border border-violet-500/25 bg-violet-500/[0.08] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-violet-300">What happened in your fix</h3>
              <div className="mt-3 space-y-2 text-sm text-white/75">
                <p>
                  <span className="font-semibold text-white">You selected:</span>{" "}
                  {result.selfTags?.length ? result.selfTags.join(", ") : "No techniques selected"}
                </p>
                <p>
                  <span className="font-semibold text-white">AI detected:</span>{" "}
                  {result.detectedTags?.length ? result.detectedTags.join(", ") : "No clear techniques detected"}
                </p>
                {result.selfAwarenessScore !== undefined && (
                  <p>
                    <span className="font-semibold text-white">Match score:</span> {result.selfAwarenessScore}%
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="w-full rounded-2xl border border-indigo-500/25 bg-indigo-950/30 p-4">
            <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-300">
              <Lightbulb className="h-3.5 w-3.5" />
              Lesson
            </h3>
            <p className="text-sm text-white/70">{result.lesson}</p>
          </div>

          {result.gameCompleted ? (
            <div className="w-full rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 to-orange-500/15 p-5 text-center">
              <p className="text-lg font-black text-amber-300">Prompt Debugger completed!</p>
              <p className="mt-1 text-sm text-amber-200/80">
                All {MAX_DESIGNED_LEVEL} levels cleared, from your first prompt to advanced prompt
                engineering. Replay any level anytime to sharpen your skills further.
              </p>
            </div>
          ) : (
            leveledUp && (
              <div className="w-full rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center text-sm font-bold text-amber-300">
                ?? Level {result.unlockedLevel} unlocked!
              </div>
            )
          )}

          {result.isGuestRound && (
            <p className="text-center text-xs text-white/40">
              Playing as a guest - sign up to save your progress and claim your Joules.
            </p>
          )}

          <div className="flex w-full gap-3">
            <button
              onClick={() => router.push("/ai-games/prompt-debugger")}
              className="flex-1 rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Back to Levels
            </button>
            <button
              onClick={() => {
                sessionStorage.removeItem("pdResult")
                router.push("/ai-games/prompt-debugger")
              }}
              className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90"
            >
              {result.gameCompleted ? "Replay a Level ?" : leveledUp ? "Next Challenge ?" : "Play Again ?"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


