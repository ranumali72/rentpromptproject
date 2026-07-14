"use client"

import { useState } from "react"
import { toast } from "sonner"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, FillerSegment } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"

interface Props {
  roundId: string
  segments: FillerSegment[]
  guestToken?: string | null
  onContinue: (result: AnswerResult) => void
}

export default function RemoveFillerChallenge({ roundId, segments, guestToken, onContinue }: Props) {
  const [selected, setSelected] = useState<number[]>([])
  const [result, setResult] = useState<AnswerResult | null>(null)
  const [loading, setLoading] = useState(false)

  const toggle = (index: number) => {
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]))
  }

  const handleSubmit = async () => {
    if (selected.length === 0) {
      toast.error("Tap the segments you think are unnecessary filler.")
      return
    }
    setLoading(true)
    try {
      const data: AnswerResult = await answerPromptDebuggerRound(
        roundId,
        { selectedFillerIndices: selected },
        guestToken,
      )
      setResult(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to grade your selection")
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    return (
      <ChallengeResultCard
        correct={result.correct}
        totalScore={result.totalScore}
        explanation={result.explanation}
        lesson={result.lesson}
        onContinue={() => onContinue(result)}
      />
    )
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-[#111827] p-5">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-white/40">
        Tap the words/phrases that are unnecessary filler
      </p>

      <div className="rounded-2xl border border-white/10 bg-[#0b101c] p-4 leading-loose">
        {segments.map((seg) => (
          <button
            key={seg.index}
            onClick={() => toggle(seg.index)}
            className={`mr-1.5 mb-1.5 inline-block rounded-md px-1.5 py-0.5 text-[15px] transition-all ${
              selected.includes(seg.index)
                ? "bg-red-500/25 text-red-200 line-through decoration-red-400"
                : "text-white/85 hover:bg-white/10"
            }`}
          >
            {seg.text}
          </button>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Checking..." : "Submit"}
      </button>
    </div>
  )
}
