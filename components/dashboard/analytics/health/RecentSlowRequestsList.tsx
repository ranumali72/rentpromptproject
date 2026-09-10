'use client'

import { Clock, Fingerprint } from 'lucide-react'
import type { RecentSlowRequestRow } from '@/app/hooks/use-health-metrics'
import { timeAgo } from './timeAgo'

function formatMs(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`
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
        <li
          key={`${req.requestId ?? i}-${req.at}`}
          className={compact ? 'rounded border bg-card/50 p-2.5' : 'pt-2.5 first:pt-0'}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold tabular-nums text-status-warning flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatMs(req.durationMs)}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{req.method}</span>
                <span className="font-mono text-xs text-foreground min-w-0 break-all">{req.route}</span>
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
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">{timeAgo(req.at)}</span>
            </div>
          </div>
          
          {typeof req.dbLatencyMs === 'number' && (
            <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground bg-muted/20 border rounded px-2.5 py-1.5 font-mono">
              <span className="font-semibold text-foreground">Total: {formatMs(req.durationMs)}</span>
              <span className="opacity-50">→</span>
              <span>MongoDB Query: {formatMs(req.dbLatencyMs)}</span>
              <span className="opacity-50">→</span>
              <span>Node Processing: {formatMs(Math.max(0, req.durationMs - req.dbLatencyMs))}</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
