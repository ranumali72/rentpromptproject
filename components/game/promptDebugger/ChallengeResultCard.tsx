"use client"

import { CheckCircle2, XCircle } from "lucide-react"

interface Props {
  correct: boolean
  totalScore: number
  explanation: string
  lesson: string
  onContinue: () => void
}

export default function ChallengeResultCard({ correct, totalScore, explanation, lesson, onContinue }: Props) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0a0515] p-6">
      <div className="flex items-center gap-3">
        {correct ? (
          <CheckCircle2 className="h-7 w-7 text-emerald-400" />
        ) : (
          <XCircle className="h-7 w-7 text-red-400" />
        )}
        <div>
          <p className="text-lg font-black text-white">{correct ? "Correct!" : "Not quite"}</p>
          <p className="text-xs text-white/40">Score: {totalScore}/100</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border-l-4 border-violet-500 bg-white/[0.03] p-4 text-sm text-white/80">
        {explanation}
      </div>

      <div className="mt-3 rounded-xl bg-indigo-950/30 border border-indigo-500/25 p-4">
        <p className="mb-1 text-xs font-bold uppercase tracking-wide text-indigo-300">💡 Lesson</p>
        <p className="text-sm text-white/70">{lesson}</p>
      </div>

      <button
        onClick={onContinue}
        className="mt-5 w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90"
      >
        Continue →
      </button>
    </div>
  )
}
