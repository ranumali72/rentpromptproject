'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, X, Cpu, CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { DependencyStatusBadge, dependencySeverity, type DependencyState } from './HealthStatusBadge'
import { StatTile } from './StatTile'
import { timeAgo } from './timeAgo'
import {
  useHealthProviderRequests,
  type ProviderHealthSummary,
  type ProviderTypeStats,
  type HealthRange,
  type ProviderRequestRow,
} from '@/app/hooks/use-health-metrics'
import { cn } from '@/lib/utils'

/** Minimum requests in the window before a status is considered reliable — kept in sync with MIN_SAMPLES in payload-backend/src/lib/observability/providerHealth.ts. */
const MIN_SAMPLES = 5


function providerLabel(provider: string): string {
  return provider.charAt(0).toUpperCase() + provider.slice(1)
}

function typeLabel(modelType: string): string {
  return modelType.charAt(0).toUpperCase() + modelType.slice(1)
}

function formatLatency(ms?: number): string | null {
  if (ms === undefined) return null
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.round(ms / 60_000)}m`
}

function formatTokens(n?: number): string | null {
  if (n === undefined) return null
  if (n < 1000) return `${n}`
  if (n < 1_000_000) return `${(n / 1000).toFixed(1)}K`
  return `${(n / 1_000_000).toFixed(2)}M`
}

/** A one-line, plain-English summary for the collapsed card — no percentages or jargon. */
function summaryLine(p: ProviderHealthSummary): string {
  if (p.total === 0) return 'No requests in this range'
  const reqWord = p.total === 1 ? 'request' : 'requests'
  const failed = Math.round(p.failureRate * p.total)
  if (failed === 0) return `${p.total} ${reqWord} · all succeeded`
  return `${p.total} ${reqWord} · ${failed} failed`
}

/**
 * The badge reuses the shared `unknown` state for "not enough data to judge
 * yet," but that covers two very different situations — zero traffic ever,
 * vs. some real traffic that just hasn't reached the confidence threshold.
 * Conflating them under one "Not checked" label is exactly the kind of thing
 * that reads as broken rather than "still gathering data."
 */
function badgeLabel(p: ProviderHealthSummary): string | undefined {
  if (p.state !== 'unknown') return undefined
  return p.total === 0 ? 'No data yet' : `Gathering data (${p.total}/${MIN_SAMPLES})`
}

function RequestRow({ row }: { row: ProviderRequestRow }) {
  const ok = row.status === 'settled'
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border bg-card/50 px-2.5 py-2 text-xs">
      <div className="flex items-center gap-2 min-w-0">
        {ok ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0" aria-hidden="true" />
        ) : (
          <XCircle className="h-3.5 w-3.5 text-status-danger shrink-0" aria-hidden="true" />
        )}
        <span className="font-medium text-secondary-foreground truncate">{row.model ?? 'Unknown model'}</span>
        {row.modelType && <span className="text-[10px] text-muted-foreground shrink-0">{typeLabel(row.modelType)}</span>}
      </div>
      <div className="flex items-center gap-3 text-muted-foreground shrink-0 tabular-nums">
        {formatLatency(row.providerLatencyMs) && <span>{formatLatency(row.providerLatencyMs)}</span>}
        {formatTokens(row.totalTokens) && <span>{formatTokens(row.totalTokens)} tok</span>}
        <span className="text-[10px] w-14 text-right">{timeAgo(row.createdAt)}</span>
      </div>
    </li>
  )
}

/** Mirrors RequestRow's layout so the loading state reads as "this exact list is loading," not a generic placeholder. */
function RequestRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border bg-card/50 px-2.5 py-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
        <Skeleton className="h-3 w-2/5 rounded" />
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Skeleton className="h-2.5 w-10 rounded" />
        <Skeleton className="h-2.5 w-10 rounded" />
      </div>
    </li>
  )
}

/** The individual requests behind one provider's aggregate — "which call, how long, tokens" — not just the summary count. Fetched lazily, only while this provider's detail is open. */
function RecentRequestsList({ provider, range }: { provider: string; range: HealthRange }) {
  const { data, isLoading, isFetching, isError } = useHealthProviderRequests(provider, range)
  // isLoading only covers this provider+range combo's very first fetch —
  // switching range while a provider is already expanded shows the stale
  // list instantly with isLoading false while isFetching stays true.
  const isUpdating = isFetching && !isLoading

  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1.5 flex items-center gap-1.5">
        Recent requests{data && ` (${data.requests.length}${data.truncated ? `+ of ${data.totalInRange}` : ''})`}
        {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
      </p>
      {isLoading ? (
        <ul className="space-y-1.5">
          {[...Array(3)].map((_, i) => (
            <RequestRowSkeleton key={i} />
          ))}
        </ul>
      ) : isError ? (
        <p className="text-xs text-muted-foreground py-2">Could not load recent requests.</p>
      ) : !data || data.requests.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">No individual requests to show for this range.</p>
      ) : (
        <>
          <ul className={cn('space-y-1.5 max-h-64 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
            {data.requests.map((row) => (
              <RequestRow key={row.id} row={row} />
            ))}
          </ul>
          {data.truncated && (
            <p className="text-[10px] text-muted-foreground mt-1.5">
              Showing the {data.requests.length} most recent of {data.totalInRange.toLocaleString()} — older requests
              in this range are cut off, not missing.
            </p>
          )}
        </>
      )}
    </div>
  )
}

function TypeStatRow({ stat, tokensSampleCapped }: { stat: ProviderTypeStats; tokensSampleCapped?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2 text-xs">
      <span className="font-medium text-secondary-foreground">{typeLabel(stat.modelType)}</span>
      <div className="flex items-center gap-3 text-muted-foreground tabular-nums">
        <span>{stat.count.toLocaleString()} req</span>
        {formatLatency(stat.latencyP50Ms) && <span>p50 {formatLatency(stat.latencyP50Ms)}</span>}
        {formatTokens(stat.totalTokens) && (
          <span title={`${stat.totalInputTokens?.toLocaleString()} in / ${stat.totalOutputTokens?.toLocaleString()} out${tokensSampleCapped ? ' — capped sample' : ''}`}>
            {formatTokens(stat.totalTokens)} tok{tokensSampleCapped ? '+' : ''}
          </span>
        )}
      </div>
    </div>
  )
}

function ProviderDetail({ p, range, onClose }: { p: ProviderHealthSummary; range: HealthRange; onClose: () => void }) {
  const header = (
    <div className="flex items-center justify-between gap-2 mb-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-secondary-foreground">{providerLabel(p.provider)}</span>
        <DependencyStatusBadge state={p.state} label={badgeLabel(p)} />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close details"
        className="rounded-md p-1 text-muted-foreground hover:bg-muted/50 hover:text-secondary-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )

  if (p.total === 0) {
    return (
      <div className="rounded-lg border bg-card/50 px-4 py-4">
        {header}
        <p className="text-xs text-muted-foreground">
          No requests have gone through this provider in the selected time range yet. Switch to a wider range (e.g.
          "Last 24 hours") if you expect to see something here, or generate with a model on this provider to test it.
        </p>
      </div>
    )
  }

  const failed = Math.round(p.failureRate * p.total)
  const succeeded = p.total - failed

  return (
    <div className="rounded-lg border bg-card/50 px-4 py-4 space-y-3">
      {header}
      {/* lg:, not sm: — see the identical note in EndpointHealthTable.tsx: a
          global rule forces any `grid-cols-2` element to stay 2-column below
          768px, which would silently defeat `sm:grid-cols-4`. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile label="Requests" value={p.total.toLocaleString()} sub={`${succeeded} succeeded`} />
        <StatTile
          label="Failed"
          value={failed.toLocaleString()}
          sub={`${(p.failureRate * 100).toFixed(0)}% of requests`}
          tone={failed > 0 ? 'critical' : 'neutral'}
        />
        {/* Only meaningful for a single generation type — mixed types (below) get their own per-type breakdown instead. */}
        {p.byType.length <= 1 && formatLatency(p.latencyP50Ms) && (
          <StatTile
            label="Response time"
            value={`${formatLatency(p.latencyP50Ms)} p50`}
            sub={`${formatLatency(p.latencyP95Ms)} p95`}
          />
        )}
        {p.byType.length <= 1 && formatTokens(p.totalTokens) && (
          <StatTile
            label="Tokens used"
            value={`${formatTokens(p.totalTokens)}${p.tokensSampleCapped ? '+' : ''}`}
            sub={`${formatTokens(p.totalInputTokens)} in / ${formatTokens(p.totalOutputTokens)} out${p.tokensSampleCapped ? ' — capped sample' : ''}`}
          />
        )}
      </div>

      {p.state === 'unknown' && (
        <p className="text-[11px] text-muted-foreground">
          {p.total} of the {MIN_SAMPLES} requests needed to show a reliable status in this range — status will
          switch from "Gathering data" to a real reading once that's reached.
        </p>
      )}

      {p.byType.length > 1 && (
        // More than one generation type here (e.g. Kie serving both image and
        // video) — a chat reply and a video render are different scales, so
        // each type gets its own row rather than one number that fits neither.
        <div className="space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">By generation type</p>
          {p.byType.map((t) => (
            <TypeStatRow key={t.modelType} stat={t} tokensSampleCapped={p.tokensSampleCapped} />
          ))}
        </div>
      )}

      <RecentRequestsList provider={p.provider} range={range} />

      <p className="text-[10px] text-muted-foreground">
        Response time is the provider's own reported generation time where it reports one, otherwise our measured
        time around the request. Not a live check — this reflects real traffic in the selected range.
      </p>
    </div>
  )
}

/**
 * AI provider settlement health. Dependency status itself (Mongo/Redis/R2/etc)
 * moved to the richer `DependencyTable` (history, uptime %, flapping) — this
 * panel now covers only the one thing that has no equivalent probe history:
 * provider settlement rates, which come from ProviderTasks outcomes, not a
 * live check.
 *
 * Each card is click-to-expand (matching the Endpoints table below it) —
 * the collapsed view stays a plain one-line summary; the detail behind the
 * click carries the counts, breakdown, and an explanation of what the badge
 * means, instead of packing all of that into the small card at once.
 */
/** Mirrors a provider card's collapsed layout — icon + name + summary line on the left, status badge + chevron on the right — so the loading state reads as these exact cards loading. */
function ProviderCardSkeleton() {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border bg-card/50 px-3 py-2.5">
      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-2.5 w-28" />
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Skeleton className="h-4 w-14 rounded-full" />
        <Skeleton className="h-3.5 w-3.5 rounded-sm" />
      </div>
    </div>
  )
}

export function DependencyPanel({
  providers,
  isLoading,
  range,
}: {
  providers?: ProviderHealthSummary[]
  isLoading: boolean
  range: HealthRange
}) {
  const [expanded, setExpanded] = useState<string | null>(null)

  if (isLoading || !providers) {
    return (
      <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm">
        <Skeleton className="h-4 w-24 mb-1.5" />
        <Skeleton className="h-3 w-full max-w-md mb-3" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <ProviderCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (providers.length === 0) return null

  // Worst first — see DEPENDENCY_SEVERITY. A stable sort keeps ties (e.g. two
  // providers both "OK") in their original, consistent order.
  const sortedProviders = [...providers].sort(
    (a, b) => dependencySeverity(b.state) - dependencySeverity(a.state),
  )

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-secondary-foreground mb-3">AI providers</h3>
      <p className="text-[11px] text-muted-foreground mb-3">
        How each AI provider has performed on real generations in the selected time range — not a live check. Click
        a provider for details.
      </p>
      {/* A fixed grid — cards never change size or position when one is
          selected, so opening a detail never reflows the others around it.
          The detail itself renders in one separate, full-width panel below,
          not inline inside whichever card was clicked. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {sortedProviders.map((p) => {
          const isOpen = expanded === p.provider
          const isBad = p.state === 'unreachable'
          const isSlow = p.state === 'degraded'
          return (
            <button
              key={p.provider}
              type="button"
              onClick={() => setExpanded(isOpen ? null : p.provider)}
              aria-expanded={isOpen}
              className={cn(
                'flex items-center justify-between gap-2 rounded-lg border bg-card/50 px-3 py-2.5 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
                isOpen && 'ring-2 ring-primary border-primary/40 bg-card/90',
                !isOpen && isBad && 'border-status-danger/30 bg-status-danger/5',
                !isOpen && isSlow && 'border-status-warning/30 bg-status-warning/5',
              )}
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs font-medium text-secondary-foreground truncate flex items-center gap-1.5">
                  <Cpu className="h-3 w-3 text-muted-foreground shrink-0" aria-hidden="true" />
                  {providerLabel(p.provider)}
                </span>
                <span className="text-[10px] text-muted-foreground tabular-nums">{summaryLine(p)}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <DependencyStatusBadge state={p.state} label={badgeLabel(p)} />
                {isOpen ? (
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </div>
            </button>
          )
        })}
      </div>

      {(() => {
        const selected = expanded ? providers.find((p) => p.provider === expanded) : undefined
        return (
          selected && (
            <div className="mt-3">
              <ProviderDetail p={selected} range={range} onClose={() => setExpanded(null)} />
            </div>
          )
        )
      })()}
    </div>
  )
}
