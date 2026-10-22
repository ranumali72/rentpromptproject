import { BellOff, Clock, GitCommit, Globe, Layers, RotateCcw } from 'lucide-react'
import type { ErrorGroupRow } from '@/app/hooks/use-health-errors'
import { isSnoozed } from './ErrorGroupActions'

const chip = 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs'

/**
 * Status chips for one error group — every chip carries an icon and a word,
 * so "regressed" or "snoozed" never depends on colour alone.
 */
export function ErrorGroupBadges({ group, rangeCount }: { group: ErrorGroupRow; rangeCount?: boolean }) {
  const inRange = group.countInRange
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={`${chip} bg-muted font-medium text-muted-foreground`}>{group.errorType}</span>
      {rangeCount && inRange !== undefined ? (
        <span className={`${chip} bg-muted text-foreground`} title={`${group.count.toLocaleString()} lifetime`}>
          <Layers className="h-3 w-3" aria-hidden="true" />
          {inRange.toLocaleString()}
          {group.countInRangeCapped ? '+' : ''}× in range
        </span>
      ) : (
        <span className={`${chip} bg-muted text-foreground`}>
          <Layers className="h-3 w-3" aria-hidden="true" /> {group.count.toLocaleString()}× total
        </span>
      )}
      {group.regressedAt && (
        <span className={`${chip} bg-status-danger/10 font-medium text-status-danger`}>
          <RotateCcw className="h-3 w-3" aria-hidden="true" /> Regressed
        </span>
      )}
      {group.timedOut && (
        <span className={`${chip} bg-status-warning/10 text-status-warning`}>
          <Clock className="h-3 w-3" aria-hidden="true" /> Timeout
        </span>
      )}
      {isSnoozed(group) && (
        <span className={`${chip} bg-muted text-muted-foreground`}>
          <BellOff className="h-3 w-3" aria-hidden="true" /> Snoozed
        </span>
      )}
      {group.release && (
        <span className={`${chip} border font-mono text-muted-foreground`} title="Release of the latest occurrence">
          <GitCommit className="h-3 w-3" aria-hidden="true" /> {group.release.slice(0, 12)}
        </span>
      )}
      {group.environment && (
        <span className={`${chip} border text-muted-foreground`}>
          <Globe className="h-3 w-3" aria-hidden="true" /> {group.environment}
        </span>
      )}
    </div>
  )
}
