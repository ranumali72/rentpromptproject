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
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const { content } = session
  const isRewriteType = REWRITE_TYPES.includes(content.challengeType)

  return (
    <div className="min-h-screen bg-background px-4 pb-20 pt-24 text-foreground">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 rounded-2xl border border-white/10 bg-[#111827] p-5">
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-indigo-400">
            <Target className="h-3.5 w-3.5" />
            Level {content.level} ? {getLevelLabel(content.level)}
          </div>
          <p className="text-lg font-bold leading-snug text-white">{content.task}</p>
        </div>

        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3">
          <Lightbulb className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-400" />
          <p className="text-sm text-amber-200/90">
            <strong className="font-bold text-amber-300">What to do: </strong>
            {getLevelSkill(content.level)}
          </p>
        </div>

        {submitting ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-violet-500/40 bg-violet-500/10 px-5 py-6">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
            <span className="text-sm font-bold text-violet-200">Finalizing your result...</span>
          </div>
        ) : content.challengeType === "bug-hunt" ? (
          <BugHunterChallenge
            roundId={session.roundId}
            task={content.task}
            brokenPrompt={content.brokenPrompt}
            badOutputExample={content.badOutputExample}
            hint={content.hint}
            bugBank={content.bugBank || []}
            guestToken={session.guestToken}
            maxAttempts={session.maxAttempts}
            onContinue={handleRewriteContinue}
          />
        ) : isRewriteType ? (
          <RewritePromptChallenge
            roundId={session.roundId}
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
            options={content.options || []}
            guestToken={session.guestToken}
            challengeType={content.challengeType}
            onContinue={handleAnswerContinue}
          />
        ) : content.challengeType === "arrange-sequence" ? (
          <SequenceArrangeChallenge
            roundId={session.roundId}
            items={content.items || []}
            guestToken={session.guestToken}
            onContinue={handleAnswerContinue}
          />
        ) : content.challengeType === "remove-filler" ? (
          <RemoveFillerChallenge
            roundId={session.roundId}
            segments={content.segments || []}
            guestToken={session.guestToken}
            onContinue={handleAnswerContinue}
          />
        ) : null}
      </div>
    </div>
  )
}
