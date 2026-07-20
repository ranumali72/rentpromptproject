"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, McqOption } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"
import { Button } from "@/components/ui/button"

interface Props {
  roundId: string
  options: McqOption[]
  guestToken?: string | null
  challengeType?: string
  onContinue: (result: AnswerResult) => void
}

interface DisplayOption {
  id: string
  submitIndex: number
  text: string
}

export default function TechniqueQuizChallenge({ roundId, options, guestToken, challengeType, onContinue }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [result, setResult] = useState<AnswerResult | null>(null)
  const [loading, setLoading] = useState(false)

  // Options come straight from the pool/AI-generated content — every type
  // (identify-technique's 4 answers, choose-better's 4 full candidate
  // prompts) is rendered as-is. No client-side text mangling: fabricating
  // extra "variant" options here previously baked in a giveaway wording
  // pattern (vague-sounding suffix = wrong, specific-sounding suffix =
  // right) that was identical on every single choose-better question.
  const displayOptions: DisplayOption[] = useMemo(
    () => options.map((opt) => ({ id: `opt-${opt.index}`, submitIndex: opt.index, text: opt.text })),
    [options],
  )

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
    <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
      {challengeType === "choose-better" && displayOptions.length >= 4 && (
        <div className="rounded-2xl border border-status-warning/30 bg-status-warning/5 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-status-warning">Heads up</p>
          <p className="mt-1 text-sm text-foreground/70">Multiple options may look viable — pick the most precise one.</p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {displayOptions.map((opt, idx) => {
          const isSelected = selectedCardId === opt.id
          return (
            <button
              key={opt.id}
              onClick={() => {
                setSelected(opt.submitIndex)
                setSelectedCardId(opt.id)
              }}
              className={`rounded-xl border text-left py-4 px-5 transition-colors ${
                isSelected ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 text-xs font-bold uppercase tracking-wider ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-base leading-relaxed">{opt.text}</span>
              </div>
            </button>
          )
        })}
      </div>

      <div className="border-t border-border pt-6 text-center">
        <Button onClick={handleSubmit} disabled={loading || selected === null} size="lg" className="rounded-xl font-bold">
          {loading ? "Processing…" : "Confirm selection"}
        </Button>
      </div>
    </div>
  )
}
