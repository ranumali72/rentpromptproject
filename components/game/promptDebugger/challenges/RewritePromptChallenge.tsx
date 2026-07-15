"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Zap, Lightbulb, ChevronDown } from "lucide-react"
import { runPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import { TAG_OPTIONS, type RunResult } from "@/types/promptDebugger"

interface Props {
  roundId: string
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  guestToken?: string | null
  maxAttempts: number
  onContinue: (result: RunResult, selectedTags: string[]) => void
}

export default function RewritePromptChallenge({
  roundId,
  brokenPrompt,
  badOutputExample,
  hint,
  guestToken,
  onContinue,
}: Props) {
  const [prompt, setPrompt] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  // One attempt per round - score, then hand straight off to the result page.
  // Replaying the same level again means starting a fresh (paid) round.
  const handleRun = async () => {
    if (prompt.trim().length < 25) {
      toast.error("Your prompt is still too short. Debug it properly.")
      return
    }
    setLoading(true)
    try {
      const data: RunResult = await runPromptDebuggerRound(roundId, prompt, selectedTags, guestToken)
      onContinue(data, selectedTags)
    } catch (err: any) {
      toast.error(err.message || "Failed to score your prompt")
      setLoading(false)
    }
  }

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

      {hint && (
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
          disabled={loading}
          placeholder="Rewrite the broken prompt here..."
          rows={5}
          className="w-full resize-y rounded-2xl border border-white/15 bg-[#080d17] p-4 text-[15px] text-white placeholder:text-white/30 focus:border-violet-500 focus:outline-none disabled:opacity-60"
        />

        <div className="mt-4">
          <div className="mb-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/40">
              What techniques did you use? Optional
            </p>
            <p className="mt-1 text-xs text-white/45">
              Pick any prompt-improvement techniques you used in your rewrite so we can compare them with the AI
              evaluation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {TAG_OPTIONS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                disabled={loading}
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
            One shot - <strong className="text-white">make it count.</strong>
          </span>
          <button
            onClick={handleRun}
            disabled={loading}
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
        </div>
      </div>
    </div>
  )
}
