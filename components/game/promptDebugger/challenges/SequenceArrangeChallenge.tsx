"use client"

import { useState } from "react"
import { toast } from "sonner"
import { X, ListOrdered } from "lucide-react"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, SequenceItem } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"
import { Button } from "@/components/ui/button"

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
    <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <ListOrdered className="h-4 w-4" />
          Sequence reconstruction
        </div>
      </div>

      <div className="min-h-[120px] rounded-2xl border border-border bg-card p-6">
        {arranged.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">Tap segments below to build the sequence.</p>
          </div>
        ) : (
          <ol className="flex flex-col gap-3 text-left">
            {arranged.map((item, i) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-2 border-b border-border last:border-b-0">
                <span className="flex items-center gap-4">
                  <strong className="text-primary text-lg">{i + 1}</strong>
                  <span className="text-base text-foreground/90">{item.text}</span>
                </span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-muted-foreground hover:text-status-danger transition-colors"
                  aria-label="Remove item"
                >
                  <X className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Available segments</p>
        <div className="grid gap-2">
          {available.map((item) => (
            <button
              key={item.id}
              onClick={() => addItem(item)}
              className="rounded-xl border border-border bg-card text-left py-3 px-4 text-sm text-foreground/80 transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {item.text}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border pt-6 text-center">
        <Button onClick={handleSubmit} disabled={loading || arranged.length !== items.length} size="lg" className="rounded-xl font-bold">
          {loading ? "Processing…" : "Submit sequence"}
        </Button>
      </div>
    </div>
  )
}
