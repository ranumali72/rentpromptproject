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
            <div className="mx-auto h-4 w-48 animate-pulse rounded bg-white/10" />
            <div className="mx-auto mt-4 h-10 w-2/3 animate-pulse rounded bg-white/10" />
          </div>
          <div className="mb-12 flex flex-col items-center gap-2">
            <div className="h-3 w-40 animate-pulse rounded bg-white/10" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-white/10" />
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#0a0515] p-6 md:p-8">
            <div className="h-24 w-full animate-pulse rounded-2xl bg-white/10" />
            <div className="mt-4 h-40 w-full animate-pulse rounded-2xl bg-white/10" />
            <div className="mt-4 h-14 w-full animate-pulse rounded-2xl bg-white/10" />
          </div>
        </div>
      </div>
    )
  }

  const { content } = session
  const isRewriteType = REWRITE_TYPES.includes(content.challengeType)

  return (
    <div className="relative min-h-screen bg-background px-4 pb-20 pt-24 text-foreground overflow-hidden">
      {/* Massive Background Watermark */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none opacity-[0.02]">
        <span className="text-[20vw] font-black uppercase tracking-tighter text-primary whitespace-nowrap">
          LEVEL {content.level}
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center justify-center gap-3">
            <span className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.3em] text-primary">
              <Target className="h-5 w-5 animate-pulse" />
              Level {content.level}
            </span>
            <span className="h-4 w-px bg-primary/30" />
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
              {getLevelLabel(content.level)}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight text-foreground drop-shadow-lg">
            {content.task}
          </h1>
        </div>

        <div className="mb-12 flex flex-col items-center justify-center text-center animate-fadeIn">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="h-5 w-5 text-status-warning animate-pulse" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-status-warning shadow-status-warning">
              MISSION OBJECTIVE
            </span>
          </div>
          <p className="max-w-2xl text-lg md:text-xl text-foreground/80 font-medium leading-relaxed">
            {getLevelSkill(content.level)}
          </p>
        </div>

        {submitting ? (
          <div className="rounded-3xl border border-white/10 bg-[#0a0515] p-6 md:p-8">
            <div className="flex items-center justify-center gap-2 pb-4 text-sm font-black uppercase tracking-[0.3em] text-primary">
              <div className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              Calculating Score...
            </div>
            <div className="h-24 w-full animate-pulse rounded-2xl bg-white/10" />
            <div className="mt-4 h-40 w-full animate-pulse rounded-2xl bg-white/10" />
            <div className="mt-4 h-14 w-full animate-pulse rounded-2xl bg-white/10" />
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
        ) : content.challengeType === "bug-detect" ? (
          <BugDetectChallenge
            roundId={session.roundId}
            brokenPrompt={content.brokenPrompt}
            bugBank={content.bugBank || []}
            guestToken={session.guestToken}
            onContinue={handleAnswerContinue}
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
