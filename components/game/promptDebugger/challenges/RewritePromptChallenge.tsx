"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Lightbulb, Mic, MicOff } from "lucide-react"
import { runPromptDebuggerRound } from "@/services/game/promptDebuggerService"
import { TAG_OPTIONS, type RunResult } from "@/types/promptDebugger"
import { Button } from "@/components/ui/button"
import { useVoiceInput } from "@/hooks/useVoiceInput"
import { track } from "@/lib/analytics"

interface Props {
  roundId: string
  level?: number
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  guestToken?: string | null
  maxAttempts: number
  onContinue: (result: RunResult, selectedTags: string[]) => void
}

export default function RewritePromptChallenge({
  roundId,
  level,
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
  const baseTextRef = useRef("")
  const hintRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!showHint) return
    const handleClickOutside = (e: MouseEvent) => {
      if (hintRef.current && !hintRef.current.contains(e.target as Node)) {
        setShowHint(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [showHint])

  const {
    isListening,
    startListening,
    stopListening,
    isSupported: voiceSupported,
  } = useVoiceInput({
    onTranscript: (text) => setPrompt(baseTextRef.current ? `${baseTextRef.current} ${text}` : text),
    onError: (err) => toast.error(err),
  })

  const handleMicClick = () => {
    if (isListening) {
      stopListening()
      return
    }
    baseTextRef.current = prompt.trim()
    startListening()
  }

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  // One attempt per round - score, then hand straight off to the result page.
  // Replaying the same level again means starting a fresh (paid) round.
  const handleRun = async () => {
    if (isListening) stopListening()
    if (prompt.trim().length < 25) {
      toast.error("Your prompt is still too short. Debug it properly.")
      return
    }
    setLoading(true)
    try {
      track("GAME_ROUND_SUBMITTED", { challengeType: "rewrite", level, prompt_length: prompt.trim().length })
      const data: RunResult = await runPromptDebuggerRound(roundId, prompt, selectedTags, guestToken)
      onContinue(data, selectedTags)
    } catch (err: any) {
      toast.error(err.message || "Failed to score your prompt")
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
      <div className="grid gap-5 sm:grid-cols-2">
        {brokenPrompt && (
          <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-destructive">Broken prompt</p>
            <p className="text-base leading-relaxed text-foreground">&ldquo;{brokenPrompt}&rdquo;</p>
          </div>
        )}
        {badOutputExample && (
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Resulting output</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{badOutputExample}</p>
          </div>
        )}
      </div>

      {hint && (
        <div className="relative" ref={hintRef}>
          <button onClick={() => setShowHint((v) => !v)} className="flex items-center gap-2 text-sm font-semibold text-status-warning">
            <Lightbulb className="h-4 w-4" />
            {showHint ? "Hide hint" : "Show hint"}
          </button>
          {showHint && (
            <div className="absolute left-0 right-0 top-full z-10 mt-2 rounded-xl border border-status-warning/30 bg-background p-3 shadow-lg sm:right-auto sm:w-96 sm:max-w-[calc(100vw-2.5rem)]">
              <p className="text-sm text-status-warning/90 leading-relaxed">{hint}</p>
            </div>
          )}
        </div>
      )}

      <div className="relative">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onPaste={(e) => e.preventDefault()}
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          disabled={loading}
          placeholder={isListening ? "🎤 Listening… speak now" : "Type your improved prompt here…"}
          rows={5}
          className="w-full resize-y rounded-2xl border-2 border-border bg-background p-4 pr-14 text-[15px] text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none disabled:opacity-60"
        />
        {voiceSupported && (
          <button
            type="button"
            onClick={handleMicClick}
            disabled={loading}
            title={isListening ? "Stop listening" : "Voice input"}
            aria-label={isListening ? "Stop listening" : "Voice input"}
            className={`absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
              isListening ? "animate-pulse bg-status-danger/10 text-status-danger" : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        )}
      </div>

      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Techniques applied</p>
        <div className="flex flex-wrap gap-2">
          {TAG_OPTIONS.map((tag) => {
            const isSelected = selectedTags.includes(tag)
            return (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                disabled={loading}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  isSelected ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-4 border-t border-border pt-6">
        <Button onClick={handleRun} disabled={loading} size="lg" className="gap-2 rounded-xl font-bold">
          {loading ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              Scoring…
            </>
          ) : (
            "Submit fix"
          )}
        </Button>
      </div>
    </div>
  )
}
