'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Copy-to-clipboard with a short "copied" confirmation — shared by every
 * Health list that had its own copy of this (stack traces, provider errors,
 * job errors, Resend ids, request ids). A denied clipboard permission is
 * swallowed: the text is still on screen to select by hand.
 */
export function useCopyToClipboard(resetMs = 1500) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = useCallback(
    async (text: string | undefined | null) => {
      if (!text) return
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), resetMs)
      } catch {
        // Clipboard permission denied — nothing to recover.
      }
    },
    [resetMs],
  )

  return { copied, copy }
}

export function CopyButton({
  text,
  label = 'Copy',
  ariaLabel,
  className,
}: {
  text: string | undefined | null
  label?: string
  /** Screen-reader label when `label` alone is ambiguous (e.g. "Copy request id"). */
  ariaLabel?: string
  className?: string
}) {
  const { copied, copy } = useCopyToClipboard()
  if (!text) return null
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        void copy(text)
      }}
      aria-label={ariaLabel ?? label}
      className={cn(
        'inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors rounded shrink-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      {copied ? <Check className="h-3 w-3 text-status-success" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
      {copied ? 'Copied' : label}
    </button>
  )
}
