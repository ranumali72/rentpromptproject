"use client"

import { useEffect, useMemo, useRef } from "react"
import { Lock, Check } from "lucide-react"
import { getLevelLabel, CURRICULUM_LENGTH } from "@/types/promptDebugger"

interface Props {
  unlockedLevel: number
  selectedLevel: number
  onSelect: (level: number) => void
}

// Wave-path layout constants — the strip renders the player's full history
// (level 1 onward) and scrolls horizontally; the path bobs up and down as
// levels increase so it stays lively across an endless curriculum instead
// of flattening out.
const RADIUS = 26
const SPACING_X = 88
const PADDING_X = 44
const BASELINE_Y = 108
const TOP_Y = 34
const CENTER_Y = (BASELINE_Y + TOP_Y) / 2
const AMPLITUDE = (BASELINE_Y - TOP_Y) / 2
const PATH_HEIGHT = 150

// How many locked levels beyond the player's current progress (or their
// selection, if browsing ahead) to preview at the end of the path.
const LOOKAHEAD = 4

function waveOffset(index: number) {
  return Math.round(Math.sin((index * Math.PI) / 3) * AMPLITUDE)
}

export default function PromptDebuggerLevelBar({ unlockedLevel, selectedLevel, onSelect }: Props) {
  const levels = useMemo(() => {
    // Always show the full hand-designed curriculum so players can see what's
    // ahead, plus a preview into the endless levels beyond it.
    const end = Math.max(CURRICULUM_LENGTH, unlockedLevel, selectedLevel) + LOOKAHEAD
    return Array.from({ length: end }, (_, i) => i + 1)
  }, [unlockedLevel, selectedLevel])
  const width = PADDING_X * 2 + (levels.length - 1) * SPACING_X

  const nodeCenter = (index: number) => ({
    x: PADDING_X + index * SPACING_X,
    y: CENTER_Y + waveOffset(index),
  })

  const scrollRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<HTMLDivElement>(null)
  const hasScrolledOnce = useRef(false)

  useEffect(() => {
    selectedRef.current?.scrollIntoView({
      behavior: hasScrolledOnce.current ? "smooth" : "auto",
      inline: "center",
      block: "nearest",
    })
    hasScrolledOnce.current = true
  }, [selectedLevel])

  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your path</p>
      <div ref={scrollRef} className="overflow-x-auto overflow-y-hidden no-scrollbar" style={{ height: PATH_HEIGHT }}>
        <div className="relative" style={{ width, height: PATH_HEIGHT }}>
          <svg className="absolute inset-0" width={width} height={PATH_HEIGHT}>
            {levels.slice(0, -1).map((level, i) => {
              const from = nodeCenter(i)
              const to = nodeCenter(i + 1)
              const nextLevel = level + 1
              const stroke =
                nextLevel < unlockedLevel
                  ? "hsl(var(--status-success))"
                  : nextLevel === unlockedLevel
                    ? "hsl(var(--primary))"
                    : "hsl(var(--border))"
              return (
                <line
                  key={level}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={stroke}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              )
            })}
          </svg>

          {levels.map((level, i) => {
            const { x, y } = nodeCenter(i)
            const locked = level > unlockedLevel
            const active = level === selectedLevel
            const cleared = level < unlockedLevel
            return (
              <div
                key={level}
                ref={active ? selectedRef : undefined}
                className="absolute flex w-16 flex-col items-center gap-1.5"
                style={{ left: x, top: y - RADIUS, transform: "translateX(-50%)" }}
              >
                <button
                  disabled={locked}
                  onClick={() => onSelect(level)}
                  className={`flex items-center justify-center rounded-full border-2 transition-all ${
                    active
                      ? "border-primary bg-primary shadow-[0_0_0_6px_hsl(var(--primary)/0.15)] scale-110"
                      : cleared
                        ? "border-status-success bg-status-success/15"
                        : locked
                          ? "border-border bg-secondary/60 opacity-50"
                          : "border-border bg-card hover:border-primary/50"
                  }`}
                  style={{ width: RADIUS * 2, height: RADIUS * 2 }}
                >
                  {locked ? (
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  ) : cleared ? (
                    <Check className="h-5 w-5 text-status-success-fg" strokeWidth={3} />
                  ) : (
                    <span className={`text-base font-black ${active ? "text-primary-foreground" : "text-foreground"}`}>
                      {level}
                    </span>
                  )}
                </button>
                <span
                  className={`text-center text-[10px] font-medium leading-tight ${
                    locked ? "text-muted-foreground/50" : active ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {getLevelLabel(level)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
