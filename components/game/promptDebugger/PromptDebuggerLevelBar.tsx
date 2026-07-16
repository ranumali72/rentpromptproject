"use client"

import { Lock, Check } from "lucide-react"
import { CURRICULUM_LENGTH, getLevelLabel } from "@/types/promptDebugger"

interface Props {
  unlockedLevel: number
  selectedLevel: number
  onSelect: (level: number) => void
}

export default function PromptDebuggerLevelBar({ unlockedLevel, selectedLevel, onSelect }: Props) {
  // Levels never run out — always show at least the core 20, and extend the
  // strip as the player unlocks further into endless mode (with one extra
  // locked level visible ahead as the next target).
  const visibleLevels = Math.max(CURRICULUM_LENGTH, unlockedLevel + 1)

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
      {Array.from({ length: visibleLevels }, (_, i) => i + 1).map((level) => {
        const locked = level > unlockedLevel
        const active = level === selectedLevel
        const cleared = level < unlockedLevel
        return (
          <button
            key={level}
            disabled={locked}
            onClick={() => onSelect(level)}
            className={`flex-shrink-0 min-w-[92px] rounded-2xl border px-3.5 py-3 text-left transition-all ${
              active
                ? "border-violet-500/60 bg-violet-600/20 shadow-[0_0_20px_rgba(139,92,246,0.25)]"
                : locked
                  ? "border-white/5 bg-white/[0.02] opacity-50 cursor-not-allowed"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white/50">LVL {level}</span>
              {locked ? (
                <Lock className="h-3 w-3 text-white/30" />
              ) : cleared ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : null}
            </div>
            <p className="mt-1 text-xs font-semibold leading-tight text-white line-clamp-2">
              {getLevelLabel(level)}
            </p>
          </button>
        )
      })}
    </div>
  )
}
