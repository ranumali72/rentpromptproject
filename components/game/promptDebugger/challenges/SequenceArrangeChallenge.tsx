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
    <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pt-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center gap-3">
          <div className="h-px w-8 bg-gradient-to-r from-transparent to-primary" />
          <span className="flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.4em] text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.8)]">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Sequence Reconstruction
          </span>
          <div className="h-px w-8 bg-gradient-to-l from-transparent to-primary" />
        </div>
      </div>

      <div className="relative min-h-[120px] p-6 text-center group/dropzone">
        {/* Holographic Drop Zone Brackets */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/30 group-hover/dropzone:border-primary/60 transition-colors" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/30 group-hover/dropzone:border-primary/60 transition-colors" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/30 group-hover/dropzone:border-primary/60 transition-colors" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/30 group-hover/dropzone:border-primary/60 transition-colors" />
        
        {arranged.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-8 opacity-50">
            <p className="text-sm font-mono tracking-[0.2em] uppercase text-muted-foreground">Awaiting Input Sequence...</p>
            <div className="mt-4 flex gap-2">
              <span className="w-1 h-1 rounded-full bg-primary animate-ping" style={{ animationDelay: "0ms" }} />
              <span className="w-1 h-1 rounded-full bg-primary animate-ping" style={{ animationDelay: "200ms" }} />
              <span className="w-1 h-1 rounded-full bg-primary animate-ping" style={{ animationDelay: "400ms" }} />
            </div>
          </div>
        ) : (
          <ol className="flex flex-col gap-4 text-left">
            {arranged.map((item, i) => (
              <li
                key={item.id}
                className="group/item relative flex items-center justify-between gap-4 py-2 border-b border-primary/20 hover:border-primary/60 transition-colors"
              >
                <span className="flex items-center gap-4">
                  <strong className="text-primary font-mono text-lg drop-shadow-[0_0_8px_rgba(var(--primary),0.8)]">
                    0{i + 1}
                  </strong>
                  <span className="text-base text-foreground/90 tracking-wide">{item.text}</span>
                </span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-muted-foreground/50 hover:text-status-danger transition-colors"
                  aria-label="Remove item"
                >
                  <X className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="mt-8">
        <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-muted-foreground/40" /> Available Segments
        </p>
        <div className="grid gap-3">
          {available.map((item) => (
            <button
              key={item.id}
              onClick={() => addItem(item)}
              className="group/btn relative text-left py-3 px-2 transition-all duration-300 hover:pl-6"
            >
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-px bg-primary transition-all duration-300 group-hover/btn:w-4 opacity-0 group-hover/btn:opacity-100" />
              <span className="text-sm font-medium tracking-wide text-foreground/70 group-hover/btn:text-primary transition-colors">
                {item.text}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 pt-8 border-t border-primary/20 text-center">
        <button
          onClick={handleSubmit}
          disabled={loading || arranged.length !== items.length}
          className="group relative inline-flex items-center justify-center gap-3 overflow-hidden px-12 py-4 text-xs font-black uppercase tracking-[0.3em] text-primary transition-all hover:scale-105 hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50"
        >
          <div className="absolute inset-0 border border-primary/50 group-hover:bg-primary transition-colors duration-500" style={{ clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }} />
          <span className="relative z-10">{loading ? "Processing..." : "Submit Sequence"}</span>
        </button>
      </div>
    </div>
  )
}
