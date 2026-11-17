import { cn } from '@/lib/utils'
import { formatExactDateTime, viewerTimezoneLabel } from './format'
import { timeAgo } from './timeAgo'

interface TimestampProps {
  /** ISO string or epoch ms. Nothing is rendered as a date when this is missing — `fallback` shows instead. */
  value: string | number | undefined | null
  /** `both` = exact time with "5m ago" beneath (default); `inline` = on one line; `exact` / `relative` = one of the two. */
  variant?: 'both' | 'inline' | 'exact' | 'relative'
  /** Shown when there is no value, e.g. "never". */
  fallback?: string
  className?: string
}

/**
 * The one way the Health tab shows a point in time: the exact date and time (to the second, in the viewer's
 * timezone, which the tooltip names) next to how long ago it was. Use this instead of a bare `timeAgo()` so an
 * admin can always quote when something happened.
 */
export function Timestamp({ value, variant = 'both', fallback = '—', className }: TimestampProps) {
  if (value === undefined || value === null || value === '') {
    return <span className={cn('text-muted-foreground', className)}>{fallback}</span>
  }
  const ms = typeof value === 'number' ? value : Date.parse(value)
  if (Number.isNaN(ms)) return <span className={cn('text-muted-foreground', className)}>{fallback}</span>

  const exact = formatExactDateTime(ms)
  const relative = timeAgo(ms)
  const iso = new Date(ms).toISOString()
  const title = `${exact} ${viewerTimezoneLabel(new Date(ms))}\n${iso} (UTC)`

  if (variant === 'exact') {
    return (
      <time dateTime={iso} title={title} className={cn('tabular-nums', className)}>
        {exact}
      </time>
    )
  }
  if (variant === 'relative') {
    return (
      <time dateTime={iso} title={title} className={cn('tabular-nums', className)}>
        {relative}
      </time>
    )
  }
  if (variant === 'inline') {
    return (
      <time dateTime={iso} title={title} className={cn('tabular-nums', className)}>
        {exact} <span className="text-muted-foreground">· {relative}</span>
      </time>
    )
  }
  return (
    <time dateTime={iso} title={title} className={cn('inline-flex flex-col leading-tight tabular-nums', className)}>
      <span>{exact}</span>
      <span className="text-[11px] text-muted-foreground">{relative}</span>
    </time>
  )
}
