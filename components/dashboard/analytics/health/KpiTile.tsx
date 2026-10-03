import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { MetricInfo } from './MetricInfo'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * Shared top-of-tab KPI tile — icon + label (+ optional info popover) above
 * either a plain number/string or arbitrary content (a status badge, for
 * example). Used at the top of every sub-tab (Errors, Tasks, Health) so the
 * four-tile row reads as one consistent pattern across the whole dashboard.
 */
export function KpiTile({
  label,
  value,
  content,
  icon: Icon,
  color,
  info,
}: {
  label: string
  /** Plain value — mutually exclusive with `content`. */
  value?: string | number
  /** Arbitrary content in place of a plain value (e.g. a status badge). */
  content?: ReactNode
  icon: React.ComponentType<{ className?: string }>
  color: string
  /** Short "what does this mean" explanation — renders as a click-to-open info icon next to the label. Omit when the label is self-explanatory. */
  info?: ReactNode
}) {
  return (
    <div className="min-w-0 rounded border bg-card/50 p-4 transition-colors hover:bg-card/80 sm:p-5">
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="flex min-w-0 flex-wrap items-center gap-1 break-words text-xs font-medium text-muted-foreground">
          {label}
          {info && <MetricInfo label={label}>{info}</MetricInfo>}
        </p>
        <div className={cn('shrink-0 p-2 rounded-full', color)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      {content ?? <h2 className="text-2xl font-bold text-foreground tabular-nums">{value}</h2>}
    </div>
  )
}

/** Mirrors KpiTile's layout so the loading state reads as "these exact tiles are loading," not a generic gray block. */
export function KpiTileSkeleton() {
  return (
    <div className="rounded border bg-card/50 p-5">
      <div className="flex items-center justify-between mb-2">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-7 w-7 rounded-full" />
      </div>
      <Skeleton className="h-7 w-14" />
    </div>
  )
}
