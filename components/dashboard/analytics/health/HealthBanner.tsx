'use client'

import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HealthMetricsResponse } from '@/app/hooks/use-health-metrics'
import type { HealthDependenciesResponse } from '@/app/hooks/use-health-dependencies'
import type { HealthTasksResponse } from '@/app/hooks/use-health-tasks'
import type { HealthErrorsResponse } from '@/app/hooks/use-health-errors'

type Severity = 'critical' | 'warning' | 'ok'

interface BannerCandidate {
  severity: Severity
  message: string
}

const RANK: Record<Severity, number> = { ok: 0, warning: 1, critical: 2 }

function worstOf(candidates: BannerCandidate[]): BannerCandidate {
  return candidates.reduce((worst, c) => (RANK[c.severity] > RANK[worst.severity] ? c : worst), {
    severity: 'ok' as Severity,
    message: 'All systems normal — no active issues across errors, tasks, delivery, or dependencies.',
  })
}

/**
 * One plain-English sentence naming the single worst active issue across all
 * four domains, so an admin never has to visit four tabs to learn there's a
 * problem. Picks the worst, not a summary of all — a banner listing everything
 * wrong is not the thing that gets read under pressure.
 */
export function HealthBanner({
  health,
  dependencies,
  tasks,
  errors,
}: {
  health?: HealthMetricsResponse
  dependencies?: HealthDependenciesResponse
  tasks?: HealthTasksResponse
  errors?: HealthErrorsResponse
}) {
  const candidates: BannerCandidate[] = []

  if (dependencies?.banner?.message) {
    candidates.push({
      severity: dependencies.banner.critical ? 'critical' : 'warning',
      message: dependencies.banner.message,
    })
  }

  if (tasks && tasks.state !== 'healthy' && (tasks.reasons?.length ?? 0) > 0) {
    candidates.push({
      severity: tasks.state === 'unhealthy' || tasks.state === 'down' ? 'critical' : 'warning',
      message: `Background tasks: ${tasks.reasons[0]}.`,
    })
  }

  // Defensive: this API response's `kpis` sub-object is trusted at the type
  // level but never assumed present at runtime — a malformed or transitional
  // response here must degrade the banner to "nothing to say," never crash
  // the whole admin dashboard around it.
  const serverErrors = errors?.kpis?.serverErrors
  if (serverErrors !== undefined && serverErrors > 0) {
    candidates.push({
      severity: serverErrors >= 5 ? 'critical' : 'warning',
      message: `${serverErrors} distinct server error${serverErrors === 1 ? '' : 's'} unresolved, affecting ${errors?.kpis?.occurrences ?? 0} request${(errors?.kpis?.occurrences ?? 0) === 1 ? '' : 's'}.`,
    })
  }

  if (health && health.status !== 'healthy') {
    candidates.push({
      severity: health.status === 'down' ? 'critical' : health.status === 'unhealthy' ? 'critical' : 'warning',
      message: `Overall system health is ${health.status} — ${health.unhealthyEndpoints?.length ?? 0} endpoint${(health.unhealthyEndpoints?.length ?? 0) === 1 ? '' : 's'} outside its latency/error budget.`,
    })
  }

  const worst = worstOf(candidates)

  const config: Record<Severity, { icon: typeof CheckCircle2; className: string }> = {
    critical: { icon: AlertOctagon, className: 'border-status-danger/30 bg-status-danger/10 text-status-danger shadow-sm shadow-status-danger/5 backdrop-blur-md' },
    warning: {
      icon: AlertTriangle,
      className: 'border-status-warning/30 bg-status-warning/10 text-status-warning shadow-sm shadow-status-warning/5 backdrop-blur-md',
    },
    ok: {
      icon: CheckCircle2,
      className: 'border-status-success/30 bg-status-success/10 text-status-success shadow-sm shadow-status-success/5 backdrop-blur-md',
    },
  }
  const { icon: Icon, className } = config[worst.severity]

  return (
    <div className={cn('flex items-center gap-3.5 rounded-xl border px-5 py-4 transition-all duration-300 ease-in-out', className)}>
      <Icon className="h-5 w-5 shrink-0" />
      {/* min-w-0 is load-bearing: a flex child defaults to min-width:auto, which
          refuses to shrink below its content and pushes the text past the
          container instead of wrapping. break-words handles route names and
          other long unbroken tokens that appear in these messages. */}
      <p className="min-w-0 flex-1 text-sm font-medium leading-snug break-words">{worst.message}</p>
    </div>
  )
}
