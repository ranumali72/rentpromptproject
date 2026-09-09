import { AlertOctagon, AlertTriangle, CheckCircle2, XOctagon, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export type HealthState = 'healthy' | 'degraded' | 'unhealthy' | 'down'
export type DependencyState = 'ok' | 'disabled' | 'unreachable' | 'degraded' | 'unknown'

/**
 * Colorblind-safe status indicator: every state pairs an icon, a text label,
 * and a color — never color alone. Semantic color (good/warning/critical) is
 * kept separate from the brand accent so it reads correctly regardless of theme.
 */
export const HEALTH_CONFIG: Record<
  HealthState,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  healthy: {
    label: 'Healthy',
    icon: CheckCircle2,
    className: 'bg-status-success/10 text-status-success border-status-success/20',
  },
  degraded: {
    label: 'Degraded',
    icon: AlertTriangle,
    className: 'bg-status-warning/10 text-status-warning border-status-warning/20',
  },
  // Unhealthy and Down share the same danger hue (the token system has no
  // separate "orange" tier) — differentiated by icon shape and label instead,
  // consistent with this component's own colorblind-safe rule below. Down
  // gets a stronger fill to still read as the more severe of the two.
  unhealthy: {
    label: 'Unhealthy',
    icon: AlertOctagon,
    className: 'bg-status-danger/10 text-status-danger border-status-danger/20',
  },
  down: {
    label: 'Down',
    icon: XOctagon,
    className: 'bg-status-danger/20 text-status-danger border-status-danger/30',
  },
}

export function HealthStatusBadge({
  state,
  size = 'md',
  className,
}: {
  state: HealthState
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const config = HEALTH_CONFIG[state] ?? HEALTH_CONFIG.healthy
  const Icon = config.icon
  const sizing =
    size === 'lg'
      ? 'text-sm px-3 py-1.5 gap-2'
      : size === 'sm'
        ? 'text-xs px-2 py-0.5 gap-1'
        : 'text-xs px-2.5 py-1 gap-1.5'
  const iconSize = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-medium whitespace-nowrap',
        config.className,
        sizing,
        className,
      )}
    >
      <Icon className={iconSize} aria-hidden="true" />
      {config.label}
    </span>
  )
}

/** Same contract, for the finer-grained dependency states (disabled/unknown included). */
const DEPENDENCY_CONFIG: Record<
  DependencyState,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  ok: {
    label: 'OK',
    icon: CheckCircle2,
    className: 'bg-status-success/10 text-status-success border-status-success/20',
  },
  degraded: {
    label: 'Slow',
    icon: AlertTriangle,
    className: 'bg-status-warning/10 text-status-warning border-status-warning/20',
  },
  unreachable: {
    label: 'Unreachable',
    icon: XOctagon,
    className: 'bg-status-danger/10 text-status-danger border-status-danger/20',
  },
  // "Disabled" is a deliberate off-switch, not a severity — kept neutral
  // (muted) rather than colored, so it never competes for attention with a
  // real problem.
  disabled: {
    label: 'Disabled',
    icon: HelpCircle,
    className: 'bg-muted text-muted-foreground border-border',
  },
  // "Not checked"/"gathering data" is an epistemic state (we don't know yet),
  // not a severity — status-info reads as "actively being learned," distinct
  // from both a real problem (danger/warning) and a deliberate off state.
  unknown: {
    label: 'Not checked',
    icon: HelpCircle,
    className: 'bg-status-info/10 text-status-info border-status-info/20',
  },
}

export function DependencyStatusBadge({
  state,
  className,
  label,
}: {
  state: DependencyState
  className?: string
  /** Override the default label text (icon/color still come from `state`) — e.g. distinguishing "no data at all" from "some data, not enough yet" within the same `unknown` state. */
  label?: string
}) {
  const config = DEPENDENCY_CONFIG[state] ?? DEPENDENCY_CONFIG.unknown
  const Icon = config.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        config.className,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label ?? config.label}
    </span>
  )
}

export function healthRank(state: HealthState): number {
  return ['healthy', 'degraded', 'unhealthy', 'down'].indexOf(state)
}

const DEPENDENCY_SEVERITY: Record<DependencyState, number> = {
  unreachable: 4,
  degraded: 3,
  unknown: 2,
  ok: 1,
  disabled: 0,
}

/** Worst-first ranking for dependency states — higher is more severe. */
export function dependencySeverity(state: DependencyState): number {
  return DEPENDENCY_SEVERITY[state]
}
