"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Eraser } from "lucide-react"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, FillerSegment } from "@/types/promptDebugger"
import { Button } from "@/components/ui/button"
import { track } from "@/lib/analytics"

interface Props {
  roundId: string
  level?: number
  segments: FillerSegment[]
  guestToken?: string | null
  onContinue: (result: AnswerResult) => void
}

export default function RemoveFillerChallenge({ roundId, level, segments, guestToken, onContinue }: Props) {
  const [selected, setSelected] = useState<number[]>([])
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
      track("GAME_ROUND_SUBMITTED", { challengeType: "remove-filler", level, selected_count: selected.length })
      const data: AnswerResult = await answerPromptDebuggerRound(
        roundId,
        { selectedFillerIndices: selected },
        guestToken,
      )
      onContinue(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to grade your selection")
      setLoading(false)
    }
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
        <div className="flex flex-col gap-3 text-lg">
          {segments.map((seg) => {
            const isSelected = selected.includes(seg.index)
            return (
              <div key={seg.index}>
                <button
                  type="button"
                  onClick={() => toggle(seg.index)}
                  className={`inline appearance-none rounded-md border-0 bg-transparent px-1.5 py-0.5 leading-loose outline-none transition-colors [box-decoration-break:clone] [-webkit-box-decoration-break:clone] focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    isSelected
                      ? "bg-status-danger/10 font-semibold text-status-danger line-through decoration-status-danger/70 decoration-2"
                      : "text-foreground/90 hover:bg-primary/10 hover:text-primary"
                  }`}
                >
                  {seg.text}
                </button>
              </div>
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
