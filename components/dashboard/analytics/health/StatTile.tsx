import { cn } from '@/lib/utils'

/**
 * One metric tile — the shared "premium dashboard" building block used across
 * every expanded detail panel on the Health tab (endpoints, AI providers).
 * Tone highlights a value that itself explains part of a verdict (errors,
 * timeouts, failures) — a clean number stays neutral.
 */
export function StatTile({
  label,
  value,
  sub,
  tone = 'neutral',
  capitalize,
}: {
  label: string
  value: string
  sub?: string
  tone?: 'neutral' | 'warning' | 'critical'
  capitalize?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card px-3 py-2.5 transition-colors',
        tone === 'critical' && 'border-status-danger/30 bg-status-danger/5',
        tone === 'warning' && 'border-status-warning/30 bg-status-warning/5',
      )}
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={cn(
          'mt-1 text-sm font-semibold tabular-nums',
          tone === 'critical' && 'text-status-danger',
          tone === 'warning' && 'text-status-warning',
          tone === 'neutral' && 'text-secondary-foreground',
          capitalize && 'capitalize',
        )}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p>}
    </div>
  )
}
