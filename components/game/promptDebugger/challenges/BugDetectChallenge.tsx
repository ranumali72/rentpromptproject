"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Bug } from "lucide-react"
import { detectPromptDebuggerBugs } from "@/services/game/promptDebuggerService"
import type { AnswerResult, BugDetectApiResult, BugOption } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"
import { Button } from "@/components/ui/button"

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
    <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <Bug className="h-4 w-4" />
          Vulnerability scan
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Identify every anomaly in this prompt.</p>
      </div>

      {brokenPrompt && (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-5 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-destructive">Target prompt</p>
          <p className="text-lg leading-relaxed text-foreground">&ldquo;{brokenPrompt}&rdquo;</p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {bugBank.map((bug) => {
          const isSelected = selected.includes(bug.index)
          return (
            <button
              key={bug.index}
              onClick={() => toggle(bug.index)}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                isSelected ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <span>🐛</span>
              <span className="flex-1 text-sm">{bug.text}</span>
            </button>
          )
        })}
      </div>

      <div className="border-t border-border pt-6 text-center">
        <Button onClick={handleSubmit} disabled={loading} size="lg" className="rounded-xl font-bold">
          {loading ? "Analyzing…" : "Lock in bugs"}
        </Button>
      </div>
    </div>
  )
}
