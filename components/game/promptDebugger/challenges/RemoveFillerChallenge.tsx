"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Eraser } from "lucide-react"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, FillerSegment } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"
import { Button } from "@/components/ui/button"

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
    <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-status-danger">
          <Eraser className="h-4 w-4" />
          Noise reduction
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Tap the filler words to remove them.</p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="leading-loose md:leading-[2.5] text-lg">
          {segments.map((seg) => {
            const isSelected = selected.includes(seg.index)
            return (
              <button
                key={seg.index}
                onClick={() => toggle(seg.index)}
                className={`inline-block px-1 mx-0.5 rounded transition-colors ${
                  isSelected
                    ? "text-status-danger bg-status-danger/10 line-through decoration-status-danger/70 decoration-2 font-semibold"
                    : "text-foreground/90 hover:text-primary hover:bg-primary/10"
                }`}
              >
                {seg.text}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-border pt-6 text-center">
        <Button onClick={handleSubmit} disabled={loading} size="lg" className="rounded-xl font-bold">
          {loading ? "Processing…" : "Submit"}
        </Button>
      </div>
    </div>
  )
}
