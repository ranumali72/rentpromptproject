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
    <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pt-8">
      {challengeType === "choose-better" && displayOptions.length >= 4 && (
        <div className="text-center animate-fadeIn mb-2">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.3em] text-status-warning drop-shadow-[0_0_8px_rgba(var(--status-warning),0.8)]">
            Strategic Advisory
          </p>
          <p className="text-sm font-medium text-foreground/70">
            MULTIPLE OPTIONS MAY APPEAR VIABLE. SELECT THE MOST PRECISE DIRECTIVE.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {displayOptions.map((opt, idx) => {
          const isSelected = selectedCardId === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => {
                setSelected(opt.submitIndex)
                setSelectedCardId(opt.id)
              }}
              className={`group/opt relative text-left py-4 px-6 transition-all duration-300 ${
                isSelected
                  ? "bg-primary/5 text-primary"
                  : "bg-transparent text-foreground/70 hover:bg-white/[0.02] hover:text-foreground"
              }`}
            >
              {/* Borderless Holographic Indicator */}
              <div className={`absolute left-0 top-0 bottom-0 w-[2px] transition-colors duration-300 ${isSelected ? "bg-primary shadow-[0_0_10px_rgba(var(--primary),1)]" : "bg-transparent group-hover/opt:bg-primary/30"}`} />
              
              <div className="flex items-start gap-4">
                <span className={`mt-0.5 text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${
                  isSelected 
                    ? "text-primary drop-shadow-[0_0_5px_rgba(var(--primary),0.8)]" 
                    : "text-muted-foreground/50 group-hover/opt:text-primary/50"
                }`}>
                  [{String.fromCharCode(65 + idx)}]
                </span>
                <span className={`text-base leading-relaxed tracking-wide ${isSelected ? "font-semibold" : "font-normal"}`}>
                  {opt.text}
                </span>
              </div>
            </button>
          )
        })}
      </div>
      
      <div className="mt-12 pt-8 border-t border-primary/20 text-center">
        <button
          onClick={handleSubmit}
          disabled={loading || selected === null}
          className="group relative inline-flex items-center justify-center gap-3 overflow-hidden px-12 py-4 text-xs font-black uppercase tracking-[0.3em] text-primary transition-all hover:scale-105 hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50"
        >
          <div className="absolute inset-0 border border-primary/50 group-hover:bg-primary transition-colors duration-500" style={{ clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }} />
          <span className="relative z-10">{loading ? "Processing..." : "Confirm Selection"}</span>
        </button>
      </div>
    </div>
  )
}
