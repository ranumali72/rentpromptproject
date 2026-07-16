"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Bug } from "lucide-react"
import { detectPromptDebuggerBugs } from "@/services/game/promptDebuggerService"
import type { AnswerResult, BugDetectApiResult, BugOption } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"

interface Props {
  roundId: string
  brokenPrompt?: string
  bugBank: BugOption[]
  guestToken?: string | null
  onContinue: (result: AnswerResult) => void
}

// Standalone "spot the bug" level — detection is the whole round, scored on
// accuracy alone. Unlike the legacy bug-hunt flow, there is no repair phase
// here: fixing a diagnosed bug is a separate later level (bug-repair).
export default function BugDetectChallenge({ roundId, brokenPrompt, bugBank, guestToken, onContinue }: Props) {
  const [selected, setSelected] = useState<number[]>([])
  const [result, setResult] = useState<BugDetectApiResult | null>(null)
  const [loading, setLoading] = useState(false)

  const toggle = (index: number) => {
    if (result) return
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]))
  }

  const handleSubmit = async () => {
    if (selected.length === 0) {
      toast.error("Select at least one prompt bug.")
      return
    }
    setLoading(true)
    try {
      const data: BugDetectApiResult = await detectPromptDebuggerBugs(roundId, selected, guestToken)
      setResult(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to grade bug detection")
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    const explanation =
      result.wrong > 0
        ? `You found ${result.correct}/${result.totalReal} real bugs, with ${result.wrong} false positive${result.wrong === 1 ? "" : "s"}.`
        : `You found ${result.correct}/${result.totalReal} real bugs.`
    return (
      <ChallengeResultCard
        correct={result.passed}
        totalScore={result.totalScore}
        explanation={explanation}
        lesson={result.lesson}
        onContinue={() =>
          onContinue({
            success: true,
            correct: result.passed,
            totalScore: result.totalScore,
            explanation,
            lesson: result.lesson,
          })
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pt-8">
      <div className="text-center mb-4">
        <div className="inline-flex items-center justify-center gap-3">
          <div className="h-px w-8 bg-gradient-to-r from-transparent to-primary" />
          <span className="flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.4em] text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.8)]">
            <Bug className="h-4 w-4 animate-bounce" />
            Vulnerability Scan
          </span>
          <div className="h-px w-8 bg-gradient-to-l from-transparent to-primary" />
        </div>
        <p className="mt-4 text-sm font-medium tracking-wide text-foreground/60">
          IDENTIFY EVERY ANOMALY IN THIS PROMPT.
        </p>
      </div>

      {brokenPrompt && (
        <div className="relative animate-fadeIn text-center mb-8">
          <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-full max-w-lg h-32 bg-status-danger/5 rounded-full blur-3xl pointer-events-none" />
          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-status-danger/80">Target Signature</p>
          <p className="text-xl md:text-2xl font-light leading-relaxed text-foreground drop-shadow-md">&ldquo;{brokenPrompt}&rdquo;</p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {bugBank.map((bug) => {
          const isSelected = selected.includes(bug.index)
          return (
            <button
              key={bug.index}
              onClick={() => toggle(bug.index)}
              className={`group relative flex items-center gap-4 text-left py-3 px-4 transition-all duration-300 ${
                isSelected ? "text-primary scale-[1.02]" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span className={`font-mono text-sm font-black transition-colors ${isSelected ? "text-primary" : "text-muted-foreground/30 group-hover:text-primary/50"}`}>[</span>
              <span className="flex-1 text-base tracking-wide flex items-center gap-3">
                <span className={`transition-opacity ${isSelected ? "opacity-100" : "opacity-30 group-hover:opacity-70"}`}>🐛</span>
                {bug.text}
              </span>
              <span className={`font-mono text-sm font-black transition-colors ${isSelected ? "text-primary" : "text-muted-foreground/30 group-hover:text-primary/50"}`}>]</span>

              {isSelected && <div className="absolute bottom-0 left-4 right-4 h-px bg-primary/50 shadow-[0_0_10px_rgba(var(--primary),0.8)] animate-pulse" />}
            </button>
          )
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-primary/20 text-center">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="group relative inline-flex items-center justify-center gap-3 overflow-hidden px-12 py-4 text-xs font-black uppercase tracking-[0.3em] text-primary transition-all hover:scale-105 hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50"
        >
          <div className="absolute inset-0 border border-primary/50 group-hover:bg-primary transition-colors duration-500" style={{ clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }} />
          <span className="relative z-10">{loading ? "Analyzing..." : "Lock In Anomalies"}</span>
        </button>
      </div>
    </div>
  )
}
