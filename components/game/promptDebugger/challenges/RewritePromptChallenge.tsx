"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Zap, Lightbulb, ChevronDown } from "lucide-react"
import { runPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import { TAG_OPTIONS, type RunResult } from "@/types/promptDebugger"

interface Props {
  roundId: string
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  guestToken?: string | null
  maxAttempts: number
  onContinue: (result: RunResult, selectedTags: string[]) => void
}

export default function RewritePromptChallenge({
  roundId,
  brokenPrompt,
  badOutputExample,
  hint,
  guestToken,
  onContinue,
}: Props) {
  const [prompt, setPrompt] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  // One attempt per round - score, then hand straight off to the result page.
  // Replaying the same level again means starting a fresh (paid) round.
  const handleRun = async () => {
    if (prompt.trim().length < 25) {
      toast.error("Your prompt is still too short. Debug it properly.")
      return
    }
    setLoading(true)
    try {
      const data: RunResult = await runPromptDebuggerRound(roundId, prompt, selectedTags, guestToken)
      onContinue(data, selectedTags)
    } catch (err: any) {
      toast.error(err.message || "Failed to score your prompt")
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-12 max-w-3xl mx-auto w-full">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {brokenPrompt && (
          <div className="flex-1 relative animate-fadeIn group">
            <div className="absolute -inset-4 bg-status-danger/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.3em] text-status-danger flex items-center gap-3">
              <span className="w-1 h-1 rounded-full bg-status-danger animate-pulse shadow-[0_0_8px_rgba(var(--status-danger),1)]" /> 
              Intercepted Prompt
            </p>
            <div className="relative pl-6 border-l-2 border-status-danger/40">
              <p className="text-xl md:text-2xl font-light leading-relaxed text-foreground drop-shadow-md">&ldquo;{brokenPrompt}&rdquo;</p>
            </div>
          </div>
        )}
        {badOutputExample && (
          <div className="flex-1 relative animate-fadeIn group">
             <p className="mb-3 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-3">
               <span className="w-1 h-1 rounded-full bg-muted-foreground" />
               Resulting Anomaly
             </p>
            <div className="relative pl-6 border-l-2 border-border/50">
              <p className="text-lg text-foreground/50 leading-relaxed italic font-mono tracking-tight">{badOutputExample}</p>
            </div>
          </div>
        )}
      </div>

      {hint && (
        <div className="relative -mx-4 px-4 py-1">
          <button
            onClick={() => setShowHint((v) => !v)}
            className="group flex items-center gap-4 text-left transition-colors"
          >
            <span className="flex items-center justify-center w-8 h-8 rounded-full border border-status-warning/30 bg-status-warning/5 text-status-warning group-hover:bg-status-warning/10 transition-colors">
              <Lightbulb className={`h-4 w-4 ${showHint ? "" : "animate-pulse"}`} />
            </span>
            <span className="text-xs font-black uppercase tracking-[0.2em] text-status-warning/70 group-hover:text-status-warning transition-colors">
              {showHint ? "Hide Intel" : "Request Intel"}
            </span>
          </button>
          {showHint && (
            <div className="mt-4 pl-12 animate-fadeIn">
              <p className="text-sm font-mono text-status-warning/90 leading-relaxed border-l border-status-warning/20 pl-4">{hint}</p>
            </div>
          )}
        </div>
      )}

      <div className="relative pt-8">
        <div className="absolute top-0 left-0 w-full flex items-center gap-4">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-primary/50" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2 drop-shadow-[0_0_8px_rgba(var(--primary),0.8)]">
            <Zap className="h-3.5 w-3.5" /> Initialize Override
          </p>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-primary/50" />
        </div>

        <div className="relative mt-8 group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 to-purple-500/50 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 pointer-events-none" />
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
            placeholder="Type your optimized prompt command here..."
            rows={5}
            className="relative w-full resize-y rounded-2xl border-2 border-primary/20 bg-background/80 p-5 text-[15px] font-mono text-foreground shadow-inner placeholder:text-muted-foreground/50 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-60 transition-colors"
          />
        </div>

        <div className="mt-8">
          <div className="mb-4 flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
              Applied Parameters
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {TAG_OPTIONS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  disabled={loading}
                  className={`relative overflow-hidden border px-5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-all duration-300 disabled:cursor-not-allowed ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-[0_0_15px_rgba(var(--primary),0.3)]"
                      : "border-border/50 bg-transparent text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                  style={{ clipPath: "polygon(10px 0, 10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }}
                >
                  {isSelected && <div className="absolute inset-0 bg-primary/20 animate-pulse pointer-events-none" />}
                  <span className="relative z-10">{tag}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-col md:flex-row md:items-center justify-between gap-6 pt-8 border-t border-border/30">
          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-status-danger animate-pulse rounded-sm" /> 1 ATTEMPT REMAINING
          </span>
          <button
            onClick={handleRun}
            disabled={loading}
            className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-primary px-6 py-3 text-sm font-black uppercase tracking-wider text-primary-foreground shadow-[0_0_20px_rgba(var(--primary),0.4)] transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(var(--primary),0.6)] disabled:pointer-events-none disabled:opacity-50"
          >
            <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-12deg)_translateX(-100%)] group-hover:duration-1000 group-hover:[transform:skew(-12deg)_translateX(100%)]">
              <div className="relative h-full w-8 bg-white/20" />
            </div>
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Executing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                Run Code
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
