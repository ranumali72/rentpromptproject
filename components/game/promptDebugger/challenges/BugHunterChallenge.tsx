"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Bug, ArrowRight } from "lucide-react"
import { detectPromptDebuggerBugs } from "@/services/game/promptDebuggerService"
import type { BugOption, DetectBugsResult, RunResult } from "@/types/promptDebugger"
import RewritePromptChallenge from "./RewritePromptChallenge"

interface Props {
  roundId: string
  task: string
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  bugBank: BugOption[]
  guestToken?: string | null
  maxAttempts: number
  onContinue: (result: RunResult) => void
}

export default function BugHunterChallenge({
  roundId,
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
    <div className="rounded-3xl border border-white/10 bg-[#111827] p-5">
      <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-indigo-400">
        <Bug className="h-3.5 w-3.5" />
        Find the Prompt Bug
      </div>
      <p className="mb-4 text-sm text-white/50">
        Select the problem(s) you believe exist in this prompt before repairing it.
      </p>

      {brokenPrompt && (
        <div className="mb-4 rounded-2xl border border-white/10 bg-[#0b101c] p-4">
          <p className="text-red-300/90">&ldquo;{brokenPrompt}&rdquo;</p>
        </div>
      )}

      <div className="grid gap-2">
        {bugBank.map((bug) => (
          <button
            key={bug.index}
            onClick={() => toggle(bug.index)}
            disabled={!!detectResult}
            className={`rounded-xl border px-4 py-3 text-left text-sm transition-all disabled:cursor-not-allowed ${
              selected.includes(bug.index)
                ? "border-violet-500 bg-violet-900/40 text-white"
                : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/30"
            }`}
          >
            🐛 {bug.text}
          </button>
        ))}
      </div>

      {!detectResult ? (
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-4 w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Grading..." : "Submit Bugs"}
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="rounded-xl bg-[#0c1320] p-4 text-sm text-white/70">
            You found <strong className="text-white">{detectResult.correct}</strong> of {detectResult.totalReal} real
            bugs {detectResult.wrong > 0 && <>and selected {detectResult.wrong} incorrect option(s)</>}.
            <div className="mt-3 space-y-1">
              <strong className="text-emerald-300">Real bugs:</strong>
              {detectResult.realBugs.map((b) => (
                <p key={b.index} className="text-white/60">
                  ✅ {b.text}
                </p>
              ))}
            </div>
          </div>
          <button
            onClick={() => setPhase("repair")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90"
          >
            Repair the Prompt <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
