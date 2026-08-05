"use client"

import { useState } from "react"
import { CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  correct: boolean
  totalScore: number
  explanation: string
  lesson: string
  onContinue: () => void
}

export default function ChallengeResultCard({ correct, totalScore, explanation, lesson, onContinue }: Props) {
  // Continuing kicks off a network round-trip (finalize round -> navigate).
  // Disable + relabel the button the instant it's pressed so a slow network
  // never reads as "my click didn't register" and invites a second click.
  const [continuing, setContinuing] = useState(false)

  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center gap-3">
        {correct ? (
          <CheckCircle2 className="h-7 w-7 text-status-success" />
        ) : (
          <XCircle className="h-7 w-7 text-status-danger" />
        )}
        <div>
          <p className="text-lg font-black text-foreground">{correct ? "Correct!" : "Not quite"}</p>
          <p className="text-xs text-muted-foreground">Score: {totalScore}/100</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border-l-4 border-primary bg-secondary/40 p-4 text-sm text-foreground/80">
        {explanation}
      </div>

      <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-4">
        <p className="mb-1 text-xs font-bold uppercase tracking-wide text-primary">💡 Lesson</p>
        <p className="text-sm text-foreground/70">{lesson}</p>
      </div>

      <Button
        onClick={() => {
          if (continuing) return
          setContinuing(true)
          onContinue()
        }}
        disabled={continuing}
        size="lg"
        className="mt-5 w-full rounded-xl font-bold"
      >
        {continuing ? (
          <><div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> Loading…</>
        ) : "Continue →"}
      </Button>
    </div>
  )
}
