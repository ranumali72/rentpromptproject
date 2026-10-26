'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, Clock, Fingerprint } from 'lucide-react'
import type { RecentSlowRequestRow } from '@/app/hooks/use-health-metrics'
import { RouteSourceBadge } from './RouteSourceBadge'
import { describeRoute } from './routeSource'
import { Timestamp } from './Timestamp'
import { cn } from '@/lib/utils'
import { formatMs } from './format'

/** One row, click-to-expand for the Total/DB/Node timing breakdown — collapsed by default so a list of 20+ slow requests doesn't open every breakdown at once. */
function SlowRequestRow({ req, compact }: { req: RecentSlowRequestRow; compact: boolean }) {
  const [open, setOpen] = useState(false)
  const hasBreakdown = typeof req.dbLatencyMs === 'number'

  return (
    <li className={compact ? 'rounded border bg-card/50 p-2.5' : 'pt-2.5 first:pt-0'}>
      <button
        type="button"
        onClick={() => hasBreakdown && setOpen((v) => !v)}
        aria-expanded={hasBreakdown ? open : undefined}
        className={cn(
          'w-full flex items-start justify-between gap-3 text-left',
          hasBreakdown ? 'cursor-pointer' : 'cursor-default',
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold tabular-nums text-status-warning flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatMs(req.durationMs)}
            </span>
            <RouteSourceBadge route={req.route} method={req.method} />
            <span className="font-mono text-[11px] text-muted-foreground">{req.method}</span>
            <span className="font-mono text-xs text-foreground min-w-0 break-all" title={`Route key: ${req.route}`}>
              {describeRoute(req.route, req.method).displayRoute}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            {req.requestId && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                ID: {req.requestId}
              </span>
            )}
            {req.userId && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                <Fingerprint className="h-3 w-3" /> User: {req.userId}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Timestamp value={req.at} className="items-end text-right text-[11px] text-foreground whitespace-nowrap" />
          {hasBreakdown &&
            (open ? (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            ))}
        </div>
      </button>

      {hasBreakdown && open && (
        <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground bg-muted/20 border rounded px-2.5 py-1.5 font-mono flex-wrap">
          <span className="font-semibold text-foreground">Total: {formatMs(req.durationMs)}</span>
          <span className="opacity-50">→</span>
          <span>MongoDB Query: {formatMs(req.dbLatencyMs!)}</span>
          <span className="opacity-50">→</span>
          <span>Node Processing: {formatMs(Math.max(0, req.durationMs - req.dbLatencyMs!))}</span>
        </div>
      )}
    </li>
  )
}

export function RecentSlowRequestsList({
  requests,
  emptyLabel = 'No recent slow requests.',
  compact = false,
}: {
  requests: RecentSlowRequestRow[]
  emptyLabel?: string
  compact?: boolean
}) {
  if (requests.length === 0) {
    return <p className="text-xs text-muted-foreground py-3">{emptyLabel}</p>
  }

  return (
    <ul className={compact ? 'space-y-2' : 'space-y-2.5 divide-y'}>
      {requests.map((req, i) => (
        <SlowRequestRow key={`${req.requestId ?? i}-${req.at}`} req={req} compact={compact} />
      ))}
    </ul>
  )
}
