"use client"

import { motion } from "framer-motion"
import { Flame } from "lucide-react"
import type { RubricScores } from "@/types/promptDebugger"

interface Props {
  badOutputExample?: string
  improvedOutput: string
  scores: RubricScores
  totalScore: number
  feedback: string
  selfTags: string[]
  detectedTags: string[]
  selfAwarenessScore: number
}

const SCORE_LABELS: { key: keyof RubricScores; label: string }[] = [
  { key: "clarity", label: "Clarity" },
  { key: "context", label: "Context" },
  { key: "specificity", label: "Specificity" },
  { key: "constraints", label: "Constraints" },
  { key: "outputFormat", label: "Output Format" },
]

export default function DebugScoreCard({
  badOutputExample,
  improvedOutput,
  scores,
  totalScore,
  feedback,
  selfTags,
  detectedTags,
  selfAwarenessScore,
}: Props) {
  return (
    <div className="flex flex-col gap-5">
      {badOutputExample && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-red-300">✗ Bad Prompt Output</h3>
            <p className="text-sm leading-relaxed text-white/70">{badOutputExample}</p>
          </div>
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-300">✓ Your Prompt Output</h3>
            <p className="text-sm leading-relaxed text-white/90">{improvedOutput}</p>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-white/10 bg-[#0a0515] p-6">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-400">Prompt Score</p>
          <div className="text-3xl font-black text-emerald-400">
            {totalScore}
            <span className="text-base text-white/40">/100</span>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {SCORE_LABELS.map(({ key, label }) => (
            <div key={key}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-white/60">{label}</span>
                <strong className="text-white">{scores[key]}/20</strong>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(scores[key] / 20) * 100}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl border-l-4 border-violet-500 bg-white/[0.03] p-4 text-sm text-white/80">
          {feedback}
        </div>

        <div className="mt-4 rounded-xl bg-[#0c1320] p-4 text-xs text-white/60">
          <div className="mb-1.5 flex items-center gap-1.5 font-bold text-indigo-300">
            <Flame className="h-3.5 w-3.5" />
            Self-Awareness Score: {selfAwarenessScore}%
          </div>
          <p>You selected: {selfTags.join(", ") || "none"}</p>
          <p>AI detected: {detectedTags.join(", ") || "no clear categories"}</p>
        </div>
      </div>
    </div>
  )
}
