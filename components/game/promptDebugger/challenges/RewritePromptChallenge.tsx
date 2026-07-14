"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Zap, Lightbulb, ChevronDown } from "lucide-react"
import { runPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import { TAG_OPTIONS, type RunResult } from "@/types/promptDebugger"
import DebugScoreCard from "../DebugScoreCard"

interface Props {
  roundId: string
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  guestToken?: string | null
  maxAttempts: number
  onContinue: (result: RunResult) => void
}

export default function RewritePromptChallenge({
  roundId,
  brokenPrompt,
  badOutputExample,
  hint,
  guestToken,
  maxAttempts,
  onContinue,
}: Props) {
  const [prompt, setPrompt] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [attemptsUsed, setAttemptsUsed] = useState(0)
  const [result, setResult] = useState<RunResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  const handleRun = async () => {
    if (prompt.trim().length < 25) {
      toast.error("Your prompt is still too short. Debug it properly.")
      return
    }
    if (selectedTags.length === 0) {
      toast.error("Select what you believe you fixed.")
      return
    }
    if (attemptsUsed >= maxAttempts) {
      toast.error("No attempts remaining.")
      return
    }
    setLoading(true)
    try {
      const data: RunResult = await runPromptDebuggerRound(roundId, prompt, selectedTags, guestToken)
      setResult(data)
      setAttemptsUsed(data.attemptsUsed)
    } catch (err: any) {
      toast.error(err.message || "Failed to score your prompt")
    } finally {
      setLoading(false)
    }
  }

  const attemptsRemaining = maxAttempts - attemptsUsed

  return (
    <div className="flex flex-col gap-5">
      {brokenPrompt && (
        <div className="rounded-2xl border border-white/10 bg-[#0b101c] p-4">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-indigo-400">Broken Prompt</p>
          <p className="text-red-300/90">&ldquo;{brokenPrompt}&rdquo;</p>
        </div>
      )}
      {badOutputExample && (
        <div className="rounded-2xl border border-white/10 bg-[#0b101c] p-4">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-indigo-400">Bad AI Output</p>
          <p className="text-white/60">{badOutputExample}</p>
        </div>
      )}

      {hint && !result && (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] overflow-hidden">
          <button
            onClick={() => setShowHint((v) => !v)}
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-amber-300">
              <Lightbulb className="h-4 w-4" />
              {showHint ? "Hide hint" : "Need a hint? First time writing a prompt is hard."}
            </span>
            <ChevronDown className={`h-4 w-4 text-amber-400 transition-transform ${showHint ? "rotate-180" : ""}`} />
          </button>
          {showHint && <p className="px-4 pb-4 text-sm text-amber-200/90">{hint}</p>}
        </div>
      )}

      <div className="rounded-3xl border border-white/10 bg-[#111827] p-5">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-indigo-400">Debug the Prompt</p>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={!!result || loading}
          placeholder="Rewrite the broken prompt here..."
          rows={5}
          className="w-full resize-y rounded-2xl border border-white/15 bg-[#080d17] p-4 text-[15px] text-white placeholder:text-white/30 focus:border-violet-500 focus:outline-none disabled:opacity-60"
        />

        <div className="mt-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-white/40">What did you fix?</p>
          <div className="flex flex-wrap gap-2">
            {TAG_OPTIONS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                disabled={!!result}
                className={`rounded-full border px-3.5 py-2 text-xs font-medium transition-all disabled:cursor-not-allowed ${
                  selectedTags.includes(tag)
                    ? "border-violet-500 bg-violet-900/40 text-white"
                    : "border-white/15 bg-white/[0.03] text-white/60 hover:border-white/30"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-white/50">
            Attempts remaining: <strong className="text-white">{attemptsRemaining}</strong>
          </span>
          {!result ? (
            <button
              onClick={handleRun}
              disabled={loading || attemptsRemaining <= 0}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:opacity-90 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Running...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  Run AI
                </>
              )}
            </button>
          ) : (
            <div className="flex gap-2">
              {attemptsRemaining > 0 && (
                <button
                  onClick={() => setResult(null)}
                  className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
                >
                  ↻ Debug Again
                </button>
              )}
              <button
                onClick={() => onContinue(result)}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white hover:opacity-90"
              >
                Continue →
              </button>
            </div>
          )}
        </div>
      </div>

      {result && (
        <DebugScoreCard
          badOutputExample={badOutputExample}
          improvedOutput={result.improvedOutput}
          scores={result.scores}
          totalScore={result.totalScore}
          feedback={result.feedback}
          selfTags={selectedTags}
          detectedTags={result.detectedTags}
          selfAwarenessScore={result.selfAwarenessScore}
        />
      )}
    </div>
  )
}
