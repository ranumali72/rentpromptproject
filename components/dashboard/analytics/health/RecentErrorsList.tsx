'use client'

import { ExternalLink, Clock } from 'lucide-react'
import type { RecentErrorRow } from '@/app/hooks/use-health-metrics'
import { timeAgo } from './timeAgo'

function statusColor(status: number): string {
  if (status >= 500) return 'text-status-danger'
  if (status >= 400) return 'text-status-warning'
  return 'text-muted-foreground'
}

export function RecentErrorsList({
  errors,
  emptyLabel = 'No recent errors.',
  compact = false,
}: {
  errors: RecentErrorRow[]
  emptyLabel?: string
  compact?: boolean
}) {
  if (errors.length === 0) {
    return <p className="text-xs text-muted-foreground py-3">{emptyLabel}</p>
  }

  return (
    <ul className={compact ? 'space-y-2' : 'space-y-2.5 divide-y'}>
      {errors.map((err, i) => (
        <li
          key={`${err.requestId ?? i}-${err.at}`}
          className={compact ? 'rounded-lg border bg-card/50 p-2.5' : 'pt-2.5 first:pt-0'}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-semibold tabular-nums ${statusColor(err.status)}`}>
                  {err.status}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{err.method}</span>
                <span className="font-mono text-xs text-secondary-foreground min-w-0 break-all">{err.route}</span>
                {err.timedOut && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-status-warning bg-status-warning/10 rounded-full px-1.5 py-0.5">
                    <Clock className="h-2.5 w-2.5" /> timeout
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 break-words">{err.message}</p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">{timeAgo(err.at)}</span>
              {err.postHogUrl && (
                <a
                  href={err.postHogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
                >
                  PostHog <ExternalLink className="h-2.5 w-2.5" />
                </a>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
