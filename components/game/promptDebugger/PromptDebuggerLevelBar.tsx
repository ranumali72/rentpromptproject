"use client"

import { Lock, Check } from "lucide-react"
import { CURRICULUM_LENGTH, getLevelLabel } from "@/types/promptDebugger"

interface Props {
  unlockedLevel: number
  selectedLevel: number
  onSelect: (level: number) => void
}

export default function PromptDebuggerLevelBar({ unlockedLevel, selectedLevel, onSelect }: Props) {
  // Levels never run out — always show at least the core 23, and extend the
  // strip as the player unlocks further into endless mode (with one extra
  // locked level visible ahead as the next target).
  const visibleLevels = Math.max(CURRICULUM_LENGTH, unlockedLevel + 1)

  return (
    <div className="mb-2">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your path</p>
      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
        {Array.from({ length: visibleLevels }, (_, i) => i + 1).map((level) => {
          const locked = level > unlockedLevel
          const active = level === selectedLevel
          const cleared = level < unlockedLevel
          return (
            <button
              key={level}
              disabled={locked}
              onClick={() => onSelect(level)}
              className="flex flex-shrink-0 flex-col items-center gap-2 w-16"
            >
              <div
                className={`flex h-13 w-13 items-center justify-center rounded-full border-2 transition-all ${
                  active
                    ? "border-primary bg-primary shadow-[0_0_0_6px_hsl(var(--primary)/0.15)] scale-110"
                    : cleared
                      ? "border-status-success bg-status-success/15"
                      : locked
                        ? "border-border bg-secondary/60 opacity-50"
                        : "border-border bg-card hover:border-primary/50"
                }`}
                style={{ width: 52, height: 52 }}
              >
                {locked ? (
                  <Lock className="h-4 w-4 text-muted-foreground" />
                ) : cleared ? (
                  <Check className="h-5 w-5 text-status-success-fg" strokeWidth={3} />
                ) : (
                  <span className={`text-base font-black ${active ? "text-primary-foreground" : "text-foreground"}`}>{level}</span>
                )}
              </div>
              <span className={`text-center text-[10px] font-medium leading-tight ${locked ? "text-muted-foreground/50" : active ? "text-foreground" : "text-muted-foreground"}`}>
                {getLevelLabel(level)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
