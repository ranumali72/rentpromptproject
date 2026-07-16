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
    <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pt-8">
      <div className="text-center mb-2">
        <div className="inline-flex items-center justify-center gap-3">
          <div className="h-px w-8 bg-gradient-to-r from-transparent to-status-danger" />
          <span className="flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.4em] text-status-danger drop-shadow-[0_0_8px_rgba(var(--status-danger),0.8)]">
            <span className="w-2 h-2 rounded-full bg-status-danger animate-pulse" />
            Noise Reduction
          </span>
          <div className="h-px w-8 bg-gradient-to-l from-transparent to-status-danger" />
        </div>
        <p className="mt-4 text-sm font-medium tracking-wide text-foreground/60 uppercase">
          Eliminate redundant phrasing to optimize execution speed.
        </p>
      </div>

      <div className="relative p-8 mt-4 group">
        {/* Holographic Input Borders */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-primary/30 group-hover:border-primary/60 transition-colors duration-500" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-primary/30 group-hover:border-primary/60 transition-colors duration-500" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-primary/30 group-hover:border-primary/60 transition-colors duration-500" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-primary/30 group-hover:border-primary/60 transition-colors duration-500" />
        
        <div className="leading-loose md:leading-[2.5] text-lg font-mono">
          {segments.map((seg) => {
            const isSelected = selected.includes(seg.index);
            return (
              <button
                key={seg.index}
                onClick={() => toggle(seg.index)}
                className={`inline-block px-1 mx-0.5 transition-all duration-200 ${
                  isSelected
                    ? "text-status-danger bg-status-danger/10 line-through decoration-status-danger/70 decoration-2 font-bold tracking-tight"
                    : "text-foreground/90 hover:text-primary hover:bg-primary/10"
                }`}
              >
                {seg.text}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-12 pt-8 border-t border-primary/20 text-center">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="group relative inline-flex items-center justify-center gap-3 overflow-hidden px-12 py-4 text-xs font-black uppercase tracking-[0.3em] text-primary transition-all hover:scale-105 hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50"
        >
          <div className="absolute inset-0 border border-primary/50 group-hover:bg-primary transition-colors duration-500" style={{ clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }} />
          <span className="relative z-10">{loading ? "Processing..." : "Execute Override"}</span>
        </button>
      </div>
    </div>
  )
}
