'use client'

import { BellOff, BellRing, CheckCircle2, ChevronDown, Undo2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useResolveHealthError, useSnoozeHealthError, type ErrorGroupRow } from '@/app/hooks/use-health-errors'
import { formatLocalDateTime } from './format'

const SNOOZE_OPTIONS = [
  { hours: 1, label: '1 hour' },
  { hours: 24, label: '24 hours' },
  { hours: 168, label: '7 days' },
]

export function isSnoozed(group: Pick<ErrorGroupRow, 'ignoredUntil'>, now = Date.now()): boolean {
  if (!group.ignoredUntil) return false
  const t = Date.parse(group.ignoredUntil)
  return Number.isFinite(t) && t > now
}

const pill =
  'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

/**
 * Resolve / Reopen / Snooze (1h, 24h, 7d) / Unsnooze for one error group.
 * Optimistic — the list and the detail drawer update immediately and roll
 * back if the PATCH fails (see use-health-errors.ts).
 */
export function ErrorGroupActions({ group, className }: { group: ErrorGroupRow; className?: string }) {
  const resolve = useResolveHealthError()
  const snooze = useSnoozeHealthError()
  const snoozed = isSnoozed(group)
  const busy = resolve.isPending || snooze.isPending
  // Only the most recent attempt counts: a stale snooze error must not outlive a later successful resolve (and vice versa).
  const failed = (resolve.isError && resolve.submittedAt >= snooze.submittedAt) || (snooze.isError && snooze.submittedAt > resolve.submittedAt)

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        disabled={busy}
        onClick={() => resolve.mutate({ id: group.id, resolved: !group.resolved })}
        className={cn(
          pill,
          group.resolved
            ? 'border-border text-muted-foreground hover:bg-muted'
            : 'border-status-success/30 text-status-success hover:bg-status-success/10',
        )}
      >
        {group.resolved ? (
          <>
            <Undo2 className="h-3 w-3" aria-hidden="true" /> Reopen
          </>
        ) : (
          <>
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Resolve
          </>
        )}
      </button>

      {snoozed ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => snooze.mutate({ id: group.id, hours: 0 })}
          title={`Snoozed until ${formatLocalDateTime(group.ignoredUntil)}`}
          className={cn(pill, 'border-border text-muted-foreground hover:bg-muted')}
        >
          <BellRing className="h-3 w-3" aria-hidden="true" /> Unsnooze
        </button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" disabled={busy} className={cn(pill, 'border-border text-muted-foreground hover:bg-muted')}>
              <BellOff className="h-3 w-3" aria-hidden="true" /> Snooze <ChevronDown className="h-3 w-3" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {SNOOZE_OPTIONS.map((o) => (
              <DropdownMenuItem key={o.hours} onSelect={() => snooze.mutate({ id: group.id, hours: o.hours })} className="text-xs">
                Snooze for {o.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {failed && (
        <span role="alert" className="text-xs text-status-danger">
          Update failed — change reverted.
        </span>
      )}
    </div>
  )
}
