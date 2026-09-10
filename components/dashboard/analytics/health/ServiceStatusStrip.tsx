'use client'

import { useMemo } from 'react'
import {
  Users,
  Package,
  CreditCard,
  GraduationCap,
  MessagesSquare,
  Sparkles,
  Settings,
  Layers,
  type LucideIcon,
} from 'lucide-react'
import { HealthStatusBadge, healthRank, type HealthState } from './HealthStatusBadge'
import type { EndpointHealthRow } from '@/app/hooks/use-health-metrics'
import { cn } from '@/lib/utils'

/**
 * The seven domains from payload-backend/docs/architecture/ARCHITECTURE.md §3 —
 * kept in sync with `src/lib/observability/budgets.ts`'s EndpointClass so this
 * strip and the backend's own classification never drift apart.
 */
export const DOMAIN_LABELS: Record<string, string> = {
  identity: 'Identity',
  catalogue: 'Catalogue',
  // Backend key is still `commerce` (budgets.ts) — kept as-is to avoid a
  // wider rename, but every route in this class is a PhonePe/Razorpay
  // payment-gateway call or checkout order-creation step, so "Payments" is
  // what an admin actually looking at this card wants to see.
  commerce: 'Payments',
  learning: 'Learning',
  community: 'Community',
  'ai-runtime': 'AI Runtime',
  ops: 'Ops',
  default: 'Other',
}

const DOMAIN_ICONS: Record<string, LucideIcon> = {
  identity: Users,
  catalogue: Package,
  commerce: CreditCard,
  learning: GraduationCap,
  community: MessagesSquare,
  'ai-runtime': Sparkles,
  ops: Settings,
  default: Layers,
}

/** Fallback/tie-break order — only used when severity is equal, so ties stay predictable instead of jittering between refreshes. */
const DOMAIN_ORDER = [
  'identity',
  'catalogue',
  'commerce',
  'learning',
  'community',
  'ai-runtime',
  'ops',
  'default',
]

function worstOf(states: HealthState[]): HealthState {
  let worst: HealthState = 'healthy'
  for (const s of states) if (healthRank(s) > healthRank(worst)) worst = s
  return worst
}

/**
 * Platform → domain rollup. Clicking a domain scopes the endpoint table below
 * it — the first rung of the platform → service → endpoint drill-down.
 */
export function ServiceStatusStrip({
  endpoints,
  selectedDomain,
  onSelectDomain,
}: {
  endpoints: EndpointHealthRow[]
  selectedDomain: string | null
  onSelectDomain: (domain: string | null) => void
}) {
  const domains = useMemo(() => {
    const byDomain = new Map<string, EndpointHealthRow[]>()
    for (const ep of endpoints) {
      const list = byDomain.get(ep.class) ?? []
      list.push(ep)
      byDomain.set(ep.class, list)
    }
    const summaries = DOMAIN_ORDER.filter((d) => byDomain.has(d)).map((domain) => {
      const rows = byDomain.get(domain) ?? []
      const state = worstOf(rows.map((r) => r.state))
      const requestCount = rows.reduce((sum, r) => sum + r.count, 0)
      const errorCount = rows.reduce((sum, r) => sum + r.serverErrorCount, 0)
      return { domain, state, requestCount, errorCount, endpointCount: rows.length }
    })
    // Worst first — an admin scanning this row should see what needs
    // attention immediately, not hunt for it among healthy domains. Ties
    // (e.g. two healthy domains) fall back to the stable DOMAIN_ORDER above,
    // via the filter/map order already being stable, so equal-severity
    // domains don't jitter between refreshes.
    return [...summaries].sort((a, b) => healthRank(b.state) - healthRank(a.state))
  }, [endpoints])

  if (domains.length === 0) {
    return (
      <div className="rounded border bg-card/50 p-6 text-sm text-muted-foreground">
        No request traffic recorded in this window yet.
      </div>
    )
  }

  return (
    // No `sm:` tier here deliberately: app/globals.css carries a global
    // `.grid.grid-cols-2 { grid-template-columns: repeat(2,...) !important }`
    // under `max-width: 768px` (written for one specific "InfoWidget" but
    // scoped globally), which silently overrides any `sm:grid-cols-N` on an
    // element that also has the base `grid-cols-2` class for the 640-768px
    // range. Jumping straight to `lg:` keeps every breakpoint's actual
    // rendered column count matching what this file declares.
    <div
      className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-3"
      role="group"
      aria-label="Service status by domain"
    >
      {domains.map(({ domain, state, requestCount, errorCount, endpointCount }) => {
        const isSelected = selectedDomain === domain
        const Icon = DOMAIN_ICONS[domain] ?? Layers
        const isBad = state === 'unhealthy' || state === 'down'
        const isSlow = state === 'degraded'
        return (
          <button
            key={domain}
            type="button"
            onClick={() => onSelectDomain(isSelected ? null : domain)}
            aria-pressed={isSelected}
            className={cn(
              'flex flex-col gap-2 rounded border bg-card/50 p-3.5 text-left transition-colors hover:bg-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
              isSelected && 'ring-2 ring-primary border-primary/40 bg-card/90',
              !isSelected && isBad && 'border-status-danger/30 bg-status-danger/5',
              !isSelected && isSlow && 'border-status-warning/30 bg-status-warning/5',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground truncate flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                {DOMAIN_LABELS[domain] ?? domain}
              </span>
            </div>
            <HealthStatusBadge state={state} size="sm" />
            <div className="flex items-baseline gap-1 text-[11px] text-muted-foreground tabular-nums">
              <span className="font-medium text-foreground">{requestCount.toLocaleString()}</span>
              req
              {errorCount > 0 && (
                <span className="text-status-danger font-medium ml-1">· {errorCount} err</span>
              )}
            </div>
            <span className="text-[10px] text-muted-foreground">{endpointCount} endpoint{endpointCount === 1 ? '' : 's'}</span>
          </button>
        )
      })}
    </div>
  )
}
