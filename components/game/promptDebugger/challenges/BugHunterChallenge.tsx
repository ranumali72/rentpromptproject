"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Bug, ArrowRight } from "lucide-react"
import { detectPromptDebuggerBugs } from "@/services/game/promptDebuggerService"
import type { BugOption, DetectBugsResult, RunResult } from "@/types/promptDebugger"
import RewritePromptChallenge from "./RewritePromptChallenge"
import { Button } from "@/components/ui/button"
import { track } from "@/lib/analytics"

interface Props {
  roundId: string
  level?: number
  task: string
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  bugBank: BugOption[]
  guestToken?: string | null
  maxAttempts: number
  // Forwarded straight through to RewritePromptChallenge for the repair
  // phase (see below) — must match its onContinue signature exactly.
  onContinue: (result: RunResult, selectedTags: string[]) => void
}

export default function BugHunterChallenge({
  roundId,
  level,
  brokenPrompt,
  badOutputExample,
  hint,
  bugBank,
  guestToken,
  maxAttempts,
  onContinue,
}: Props) {
  const [phase, setPhase] = useState<"detect" | "repair">("detect")
  const [selected, setSelected] = useState<number[]>([])
  const [detectResult, setDetectResult] = useState<DetectBugsResult | null>(null)
  const [loading, setLoading] = useState(false)

  const toggle = (index: number) => {
    if (detectResult) return
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]))
  }

  const handleSubmit = async () => {
    if (selected.length === 0) {
      toast.error("Select at least one prompt bug.")
      return
    }
    setLoading(true)
    try {
      track("GAME_ROUND_SUBMITTED", { challengeType: "bug-hunt-detect", level, selected_count: selected.length })
      const data: DetectBugsResult = await detectPromptDebuggerBugs(roundId, selected, guestToken)
      setDetectResult(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to grade bug detection")
    } finally {
      setLoading(false)
    }
  }

  if (phase === "repair") {
    return (
      <RewritePromptChallenge
        roundId={roundId}
        level={level}
        brokenPrompt={brokenPrompt}
        badOutputExample={badOutputExample}
        hint={hint}
        guestToken={guestToken}
        maxAttempts={maxAttempts}
        onContinue={onContinue}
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
        <p className="mt-2 text-sm text-muted-foreground">Identify anomalies before initiating the repair sequence.</p>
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
              disabled={!!detectResult}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors disabled:cursor-not-allowed ${
                isSelected ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <span>🐛</span>
              <span className="flex-1 text-sm">{bug.text}</span>
            </button>
          )
        })}
      </div>

      {!detectResult ? (
        <div className="border-t border-border pt-6 text-center">
          <Button onClick={handleSubmit} disabled={loading} size="lg" className="rounded-xl font-bold">
            {loading ? "Analyzing…" : "Lock in bugs"}
          </Button>
        </div>
      ) : (
        <div className="space-y-6 text-center">
          <div className="rounded-2xl border border-border bg-card p-6">
            <p className="text-sm text-muted-foreground mb-4">
              Found <strong className="text-primary text-base font-black">{detectResult.correct}</strong> / {detectResult.totalReal} bugs.
              {detectResult.wrong > 0 && <span className="block mt-2 text-status-warning">{detectResult.wrong} false positive{detectResult.wrong === 1 ? "" : "s"} selected.</span>}
            </p>
            <div className="inline-flex flex-col gap-2 text-left">
              <strong className="text-xs font-bold uppercase tracking-wider text-status-success mb-1">Verified bugs</strong>
              {detectResult.realBugs.map((b) => (
                <p key={b.index} className="text-sm text-foreground/80 flex items-center gap-2">
                  <span className="text-status-success">✓</span> {b.text}
                </p>
              ))}
            </div>
          </div>
          <Button onClick={() => setPhase("repair")} size="lg" className="rounded-xl font-bold">
            Start repair <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
