'use client'

import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

/**
 * The "what does this mean?" affordance for every metric on the Health tab —
 * click/tap to open, not hover-only, so it works the same on a phone as a
 * desktop (a hover-only tooltip has no equivalent on touch). Stops the click
 * from bubbling since several call sites sit inside a clickable row/card that
 * would otherwise also toggle open/closed when someone just wanted the
 * explanation.
 */
export function MetricInfo({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label ? `About ${label}` : 'What does this mean?'}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex shrink-0 items-center justify-center rounded-full text-muted-foreground/60 transition-colors hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
        >
          <Info className="h-3 w-3" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        onClick={(e) => e.stopPropagation()}
        align="start"
        sideOffset={6}
        className="w-64 max-w-[calc(100vw-2rem)] p-3 text-xs leading-relaxed text-foreground sm:w-72"
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}
