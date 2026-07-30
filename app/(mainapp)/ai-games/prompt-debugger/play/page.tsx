"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Target, Lightbulb } from "lucide-react"

import { submitPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import {
  REWRITE_TYPES,
  getLevelLabel,
  getLevelSkill,
  type RoundContent,
  type RunResult,
  type AnswerResult,
} from "@/types/promptDebugger"
import RewritePromptChallenge from "@/components/game/promptDebugger/challenges/RewritePromptChallenge"
import BugHunterChallenge from "@/components/game/promptDebugger/challenges/BugHunterChallenge"
import BugDetectChallenge from "@/components/game/promptDebugger/challenges/BugDetectChallenge"
import TechniqueQuizChallenge from "@/components/game/promptDebugger/challenges/TechniqueQuizChallenge"
import SequenceArrangeChallenge from "@/components/game/promptDebugger/challenges/SequenceArrangeChallenge"
import RemoveFillerChallenge from "@/components/game/promptDebugger/challenges/RemoveFillerChallenge"

interface PdRoundSession {
  roundId: string
  content: RoundContent
  maxAttempts: number
  guestToken?: string | null
}

export default function PromptDebuggerPlayPage() {
  const router = useRouter()
  const [session, setSession] = useState<PdRoundSession | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showQuitConfirm, setShowQuitConfirm] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem("pdRound")
    if (!raw) {
      router.replace("/ai-games/prompt-debugger")
      return
    }
    setSession(JSON.parse(raw))
  }, [router])

  const finish = async (extra: Record<string, any>) => {
    if (!session || submitting) return
    setSubmitting(true)
    try {
      const result = await submitPromptDebuggerRound(session.roundId, session.guestToken)
      sessionStorage.removeItem("pdRound")
      sessionStorage.setItem(
        "pdResult",
        JSON.stringify({
          level: session.content.level,
          challengeType: session.content.challengeType,
          task: session.content.task,
          lesson: session.content.lesson,
          badOutputExample: session.content.badOutputExample,
          ...extra,
          ...result,
        }),
      )
      router.push("/ai-games/prompt-debugger/result")
    } catch (err: any) {
      toast.error(err.message || "Failed to submit round")
      setSubmitting(false)
    }
  }

  const handleRewriteContinue = (result: RunResult, selectedTags: string[]) => {
    finish({
      roundScore: result.totalScore,
      scores: result.scores,
      feedback: result.feedback,
      improvedOutput: result.improvedOutput,
      selfAwarenessScore: result.selfAwarenessScore,
      selfTags: selectedTags,
      detectedTags: result.detectedTags,
    })
  }

  const handleAnswerContinue = (result: AnswerResult) => {
    finish({ roundScore: result.totalScore, correct: result.correct, explanation: result.explanation })
  }

  if (!session) {
    return (
      <div className="relative min-h-screen bg-background px-4 pb-20 pt-24 text-foreground">
        <div className="relative z-10 mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <div className="mx-auto h-4 w-48 animate-pulse rounded bg-secondary" />
            <div className="mx-auto mt-4 h-10 w-2/3 animate-pulse rounded bg-secondary" />
          </div>
          <div className="mb-12 flex flex-col items-center gap-2">
            <div className="h-3 w-40 animate-pulse rounded bg-secondary" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-secondary" />
          </div>
          <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
            <div className="h-24 w-full animate-pulse rounded-2xl bg-secondary" />
            <div className="mt-4 h-40 w-full animate-pulse rounded-2xl bg-secondary" />
            <div className="mt-4 h-14 w-full animate-pulse rounded-2xl bg-secondary" />
          </div>
        </div>
      </div>
    )
  }

  const { content } = session
  const isRewriteType = REWRITE_TYPES.includes(content.challengeType)

  const handleQuit = () => {
    sessionStorage.removeItem("pdRound")
    router.replace("/ai-games/prompt-debugger")
  }

  return (
    <div className="relative min-h-screen bg-background px-4 pb-20 pt-24 text-foreground">
      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Target className="h-3.5 w-3.5" />
            Level {content.level} · {getLevelLabel(content.level)}
          </span>
          <button
            onClick={() => setShowQuitConfirm(true)}
            className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-foreground transition-all hover:bg-primary/20"
          >
            Quit
          </button>
        </div>

        <h1 className="mb-3 text-center text-3xl md:text-4xl font-black leading-tight tracking-tight text-foreground">
          {content.task}
        </h1>
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-status-warning">
            <Lightbulb className="h-4 w-4" />
            Mission objective
          </div>
          <p className="max-w-2xl text-base md:text-lg text-foreground/80">{getLevelSkill(content.level)}</p>
        </div>

        {submitting ? (
          <div className="rounded-3xl border border-border bg-card p-6 md:p-8 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm font-semibold text-muted-foreground">Scoring your fix…</p>
          </div>
        ) : content.challengeType === "bug-hunt" ? (
          <BugHunterChallenge
            roundId={session.roundId}
            level={content.level}
            task={content.task}
            brokenPrompt={content.brokenPrompt}
            badOutputExample={content.badOutputExample}
            hint={content.hint}
            bugBank={content.bugBank || []}
            guestToken={session.guestToken}
            maxAttempts={session.maxAttempts}
            onContinue={handleRewriteContinue}
          />
        ) : content.challengeType === "bug-detect" ? (
          <BugDetectChallenge
            roundId={session.roundId}
            level={content.level}
            brokenPrompt={content.brokenPrompt}
            bugBank={content.bugBank || []}
            guestToken={session.guestToken}
            onContinue={handleAnswerContinue}
          />
        ) : isRewriteType ? (
          <RewritePromptChallenge
            roundId={session.roundId}
            level={content.level}
            brokenPrompt={content.brokenPrompt}
            badOutputExample={content.badOutputExample}
            hint={content.hint}
            guestToken={session.guestToken}
            maxAttempts={session.maxAttempts}
            onContinue={handleRewriteContinue}
          />
        ) : content.challengeType === "identify-technique" || content.challengeType === "choose-better" ? (
          <TechniqueQuizChallenge
            roundId={session.roundId}
            level={content.level}
            options={content.options || []}
            guestToken={session.guestToken}
            challengeType={content.challengeType}
            onContinue={handleAnswerContinue}
          />
        ) : content.challengeType === "arrange-sequence" ? (
          <SequenceArrangeChallenge
            roundId={session.roundId}
            level={content.level}
            items={content.items || []}
            guestToken={session.guestToken}
            onContinue={handleAnswerContinue}
          />
        ) : content.challengeType === "remove-filler" ? (
          <RemoveFillerChallenge
            roundId={session.roundId}
            level={content.level}
            segments={content.segments || []}
            guestToken={session.guestToken}
            onContinue={handleAnswerContinue}
          />
        ) : null}
      </div>

      {showQuitConfirm && (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={() => setShowQuitConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-1 text-lg font-bold text-foreground">Quit this round?</h2>
            <p className="mb-5 text-sm text-muted-foreground">
              If you quit now, the credit used for this round will not be refunded — it has already been deducted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowQuitConfirm(false)}
                className="flex-1 rounded-xl border border-border bg-secondary/60 py-2.5 text-sm font-semibold text-foreground transition-all hover:bg-secondary"
              >
                Continue playing
              </button>
              <button
                onClick={handleQuit}
                className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground transition-all hover:opacity-90"
              >
                Yes, quit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
