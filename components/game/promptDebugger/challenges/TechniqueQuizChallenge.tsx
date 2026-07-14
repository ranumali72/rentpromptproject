"use client"

import { useState } from "react"
import { toast } from "sonner"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, McqOption } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"

interface Props {
  roundId: string
  options: McqOption[]
  guestToken?: string | null
  onContinue: (result: AnswerResult) => void
}

export default function TechniqueQuizChallenge({ roundId, options, guestToken, onContinue }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [result, setResult] = useState<AnswerResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (selected === null) {
      toast.error("Choose an option first.")
      return
    }
    setLoading(true)
    try {
      const data: AnswerResult = await answerPromptDebuggerRound(roundId, { selectedIndex: selected }, guestToken)
      setResult(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to grade your answer")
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
      <div className="grid gap-2.5">
        {options.map((opt) => (
          <button
            key={opt.index}
            onClick={() => setSelected(opt.index)}
            className={`rounded-xl border px-4 py-3.5 text-left text-sm leading-relaxed transition-all ${
              selected === opt.index
                ? "border-violet-500 bg-violet-900/40 text-white"
                : "border-white/15 bg-white/[0.03] text-white/75 hover:border-white/30"
            }`}
          >
            {opt.text}
          </button>
        ))}
      </div>
      <button
        onClick={handleSubmit}
        disabled={loading || selected === null}
        className="mt-5 w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Checking..." : "Submit Answer"}
      </button>
    </div>
  )
}
