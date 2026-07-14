"use client"

import { useState } from "react"
import { toast } from "sonner"
import { X } from "lucide-react"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, SequenceItem } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"

interface Props {
  roundId: string
  items: SequenceItem[]
  guestToken?: string | null
  onContinue: (result: AnswerResult) => void
}

export default function SequenceArrangeChallenge({ roundId, items, guestToken, onContinue }: Props) {
  const [arranged, setArranged] = useState<SequenceItem[]>([])
  const [result, setResult] = useState<AnswerResult | null>(null)
  const [loading, setLoading] = useState(false)

  const available = items.filter((it) => !arranged.some((a) => a.id === it.id))

  const addItem = (item: SequenceItem) => setArranged((prev) => [...prev, item])
  const removeItem = (id: number) => setArranged((prev) => prev.filter((i) => i.id !== id))

  const handleSubmit = async () => {
    if (arranged.length !== items.length) {
      toast.error("Arrange every element before submitting.")
      return
    }
    setLoading(true)
    try {
      const order = arranged.map((i) => i.id)
      const data: AnswerResult = await answerPromptDebuggerRound(roundId, { order }, guestToken)
      setResult(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to grade your sequence")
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
        Tap elements in the correct order
      </p>

      <div className="mb-4 min-h-[64px] rounded-2xl border border-dashed border-violet-500/30 bg-[#0b101c] p-3">
        {arranged.length === 0 ? (
          <p className="p-2 text-sm text-white/30">Your sequence will appear here...</p>
        ) : (
          <ol className="space-y-2">
            {arranged.map((item, i) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-violet-900/30 border border-violet-500/30 px-3 py-2 text-sm text-white"
              >
                <span>
                  <strong className="mr-2 text-violet-300">{i + 1}.</strong>
                  {item.text}
                </span>
                <button onClick={() => removeItem(item.id)} className="text-white/40 hover:text-white">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="grid gap-2">
        {available.map((item) => (
          <button
            key={item.id}
            onClick={() => addItem(item)}
            className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-left text-sm text-white/75 hover:border-white/30 hover:bg-white/[0.06] transition-all"
          >
            {item.text}
          </button>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || arranged.length !== items.length}
        className="mt-5 w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Checking..." : "Submit Sequence"}
      </button>
    </div>
  )
}
