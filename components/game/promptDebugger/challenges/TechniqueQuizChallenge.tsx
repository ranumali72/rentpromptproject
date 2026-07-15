"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { answerPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import type { AnswerResult, McqOption } from "@/types/promptDebugger"
import ChallengeResultCard from "../ChallengeResultCard"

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

function createChooseBetterDisplayOptions(options: McqOption[]): DisplayOption[] {
  if (options.length !== 2) {
    return options.map((opt) => ({
      id: `opt-${opt.index}`,
      submitIndex: opt.index,
      text: opt.text,
    }))
  }

  const [first, second] = options

  return [
    {
      id: `opt-${second.index}-focused`,
      submitIndex: second.index,
      text: second.text,
    },
    {
      id: `opt-${first.index}-generic`,
      submitIndex: first.index,
      text: `${first.text} Keep it broad and let the AI decide the structure on its own.`,
    },
    {
      id: `opt-${second.index}-variant`,
      submitIndex: second.index,
      text: second.text.replace(/\.$/, "") + " Include 2-3 product benefits and keep the copy easy to scan.",
    },
    {
      id: `opt-${first.index}-variant`,
      submitIndex: first.index,
      text: `${first.text} Make it catchy, but without specifying length, audience, or key selling points.`,
    },
  ]
}

export default function TechniqueQuizChallenge({ roundId, options, guestToken, challengeType, onContinue }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [result, setResult] = useState<AnswerResult | null>(null)
  const [loading, setLoading] = useState(false)

  const displayOptions = useMemo(() => {
    if (challengeType === "choose-better") {
      return createChooseBetterDisplayOptions(options)
    }

    return options.map((opt) => ({
      id: `opt-${opt.index}`,
      submitIndex: opt.index,
      text: opt.text,
    }))
  }, [challengeType, options])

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
      {challengeType === "choose-better" && displayOptions.length >= 4 && (
        <div className="mb-4 rounded-2xl border border-violet-500/20 bg-violet-500/[0.06] px-4 py-3 text-sm text-violet-100/85">
          More than one option may look strong at first glance. Pick the one that gives the AI the clearest, most usable direction.
        </div>
      )}

      <div className="grid gap-2.5">
        {displayOptions.map((opt, idx) => (
          <button
            key={opt.id}
            onClick={() => {
              setSelected(opt.submitIndex)
              setSelectedCardId(opt.id)
            }}
            className={`rounded-xl border px-4 py-3.5 text-left text-sm leading-relaxed transition-all ${
              selectedCardId === opt.id
                ? "border-violet-500 bg-violet-900/40 text-white"
                : "border-white/15 bg-white/[0.03] text-white/75 hover:border-white/30"
            }`}
          >
            <span className="mb-2 inline-flex rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
              Option {String.fromCharCode(65 + idx)}
            </span>
            <div>{opt.text}</div>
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
