"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Bug, ArrowRight } from "lucide-react"
import { detectPromptDebuggerBugs } from "@/services/game/promptDebuggerService"
import type { BugOption, DetectBugsResult, RunResult } from "@/types/promptDebugger"
import RewritePromptChallenge from "./RewritePromptChallenge"

interface Props {
  roundId: string
  task: string
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  bugBank: BugOption[]
  guestToken?: string | null
  maxAttempts: number
  onContinue: (result: RunResult) => void
}

export default function BugHunterChallenge({
  roundId,
  brokenPrompt,
  badOutputExample,
  hint,
  bugBank,
  guestToken,
  maxAttempts,
  onContinue,
}: Props) {
  const [phase, setPhase] = useState<"detect" | "repair">("detect")
  const [selected, setSelected] = useState<number[]>([])
  const [detectResult, setDetectResult] = useState<DetectBugsResult | null>(null)
  const [loading, setLoading] = useState(false)

  const toggle = (index: number) => {
    if (detectResult) return
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]))
  }

  const handleSubmit = async () => {
    if (selected.length === 0) {
      toast.error("Select at least one prompt bug.")
      return
    }
    setLoading(true)
    try {
      const data: DetectBugsResult = await detectPromptDebuggerBugs(roundId, selected, guestToken)
      setDetectResult(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to grade bug detection")
    } finally {
      setLoading(false)
    }
  }

  if (phase === "repair") {
    return (
      <RewritePromptChallenge
        roundId={roundId}
        brokenPrompt={brokenPrompt}
        badOutputExample={badOutputExample}
        hint={hint}
        guestToken={guestToken}
        maxAttempts={maxAttempts}
        onContinue={onContinue}
      />
    )
  }

  return (
    <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pt-8">
      <div className="text-center mb-4">
        <div className="inline-flex items-center justify-center gap-3">
          <div className="h-px w-8 bg-gradient-to-r from-transparent to-primary" />
          <span className="flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.4em] text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.8)]">
            <Bug className="h-4 w-4 animate-bounce" />
            Vulnerability Scan
          </span>
          <div className="h-px w-8 bg-gradient-to-l from-transparent to-primary" />
        </div>
        <p className="mt-4 text-sm font-medium tracking-wide text-foreground/60">
          IDENTIFY ANOMALIES BEFORE INITIATING REPAIR SEQUENCE.
        </p>
      </div>

      {brokenPrompt && (
        <div className="relative animate-fadeIn text-center mb-8">
          <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-full max-w-lg h-32 bg-status-danger/5 rounded-full blur-3xl pointer-events-none" />
          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-status-danger/80">Target Signature</p>
          <p className="text-xl md:text-2xl font-light leading-relaxed text-foreground drop-shadow-md">&ldquo;{brokenPrompt}&rdquo;</p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {bugBank.map((bug) => {
          const isSelected = selected.includes(bug.index);
          return (
            <button
              key={bug.index}
              onClick={() => toggle(bug.index)}
              disabled={!!detectResult}
              className={`group relative flex items-center gap-4 text-left py-3 px-4 transition-all duration-300 disabled:cursor-not-allowed ${
                isSelected
                  ? "text-primary scale-[1.02]"
                  : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span className={`font-mono text-sm font-black transition-colors ${isSelected ? "text-primary" : "text-muted-foreground/30 group-hover:text-primary/50"}`}>[</span>
              <span className="flex-1 text-base tracking-wide flex items-center gap-3">
                <span className={`transition-opacity ${isSelected ? "opacity-100" : "opacity-30 group-hover:opacity-70"}`}>🐛</span> 
                {bug.text}
              </span>
              <span className={`font-mono text-sm font-black transition-colors ${isSelected ? "text-primary" : "text-muted-foreground/30 group-hover:text-primary/50"}`}>]</span>
              
              {/* Subtle hover/active line */}
              {isSelected && <div className="absolute bottom-0 left-4 right-4 h-px bg-primary/50 shadow-[0_0_10px_rgba(var(--primary),0.8)] animate-pulse" />}
            </button>
          );
        })}
      </div>

      {!detectResult ? (
        <div className="mt-8 pt-6 border-t border-primary/20 text-center">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="group relative inline-flex items-center justify-center gap-3 overflow-hidden px-12 py-4 text-xs font-black uppercase tracking-[0.3em] text-primary transition-all hover:scale-105 hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50"
          >
            {/* Holographic Button Effects */}
            <div className="absolute inset-0 border border-primary/50 group-hover:bg-primary transition-colors duration-500" style={{ clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }} />
            <span className="relative z-10">{loading ? "Analyzing..." : "Lock In Anomalies"}</span>
          </button>
        </div>
      ) : (
        <div className="mt-12 space-y-8 animate-fadeIn text-center">
          <div className="relative inline-block px-8 py-6">
            <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-primary/50" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-primary/50" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-primary/50" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-primary/50" />
            
            <p className="text-sm font-mono tracking-wide text-muted-foreground mb-6">
              DIAGNOSTIC COMPLETE. FOUND <strong className="text-primary text-base font-black">{detectResult.correct}</strong> / {detectResult.totalReal} THREATS.
              {detectResult.wrong > 0 && <span className="block mt-2 text-status-warning">WARNING: {detectResult.wrong} FALSE POSITIVE(S) DETECTED.</span>}
            </p>
            <div className="inline-flex flex-col gap-3 text-left">
              <strong className="text-[10px] font-black uppercase tracking-[0.3em] text-status-success mb-2">Verified Threats:</strong>
              {detectResult.realBugs.map((b) => (
                <p key={b.index} className="text-sm font-mono text-foreground/80 flex items-center gap-3">
                  <span className="text-status-success drop-shadow-[0_0_5px_rgba(var(--status-success),0.8)]">[OK]</span> {b.text}
                </p>
              ))}
            </div>
          </div>
          <div>
            <button
              onClick={() => setPhase("repair")}
              className="group relative inline-flex items-center justify-center gap-3 overflow-hidden px-12 py-4 text-xs font-black uppercase tracking-[0.3em] text-primary transition-all hover:scale-105 hover:text-primary-foreground"
            >
              <div className="absolute inset-0 border border-primary/50 group-hover:bg-primary transition-colors duration-500" style={{ clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }} />
              <span className="relative z-10 flex items-center gap-3">Initiate Repair <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-2" /></span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
