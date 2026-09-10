'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, X, Cpu, CheckCircle2, Loader2, XCircle, Copy, Check } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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

/** 'published-app-run' → 'Published App Run'. Every feature slug is a plain kebab-case string, so this needs no lookup table to stay in sync as new call sites get instrumented. Falls back for rows recorded before this field existed. */
function featureLabel(feature: string | undefined | null): string {
  if (!feature) return 'Uncategorized'
  return feature
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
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

/** A failed request expands to show why — the sanitized provider error text. A settled one has nothing to expand into, so it stays a plain row. */
function RequestRow({ row }: { row: ProviderRequestRow }) {
  const ok = row.status === 'settled'
  const canExpand = !ok && Boolean(row.errorMessage)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopyError = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!row.errorMessage) return
    try {
      await navigator.clipboard.writeText(row.errorMessage)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard permission denied — the text is still visible to select by hand, nothing to recover.
    }
  }

  const summary = (
    <div className="flex items-center justify-between gap-3 w-full text-xs">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {/* The real status (settled/failed) always shows — a failed row that
            happens to have expandable error detail must never look
            indistinguishable from "just expandable," which is what a
            chevron-only icon reads as. The chevron is an ADDITIONAL,
            secondary affordance for rows that have somewhere to expand into,
            not a replacement for the status itself. */}
        <div className="flex items-center gap-0.5 shrink-0">
          {ok ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-status-success" aria-hidden="true" />
          ) : (
            <XCircle className="h-3.5 w-3.5 text-status-danger" aria-hidden="true" />
          )}
          {canExpand &&
            (open ? (
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            ))}
        </div>
        <span className="font-medium text-foreground truncate">{row.model ?? 'Unknown model'}</span>
        {row.modelType && <span className="text-[10px] text-muted-foreground shrink-0">{typeLabel(row.modelType)}</span>}
        <span className="text-[10px] text-primary bg-primary/10 rounded-full px-1.5 py-0.5 shrink truncate max-w-[140px]">
          {featureLabel(row.feature)}
        </span>
      </div>
      {/* Fixed-width slots, not loose flex items — a row missing tokens (most
          moderation/game calls) must not shift latency/time out of the column
          every other row lines up in. Each slot renders empty rather than
          disappearing so the columns stay put regardless of which values a
          given row has. */}
      <div className="flex items-center gap-3 text-muted-foreground shrink-0 tabular-nums">
        <span className="w-11 text-right">{formatLatency(row.providerLatencyMs) ?? ''}</span>
        <span className="w-14 text-right">{formatTokens(row.totalTokens) ? `${formatTokens(row.totalTokens)} tok` : ''}</span>
        <span className="text-[10px] w-14 text-right">{timeAgo(row.createdAt)}</span>
      </div>
    </div>
  )

  if (!canExpand) {
    return (
      <li className="flex items-center py-2">
        {summary}
      </li>
    )
  }

  return (
    <li className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full py-2 text-left rounded hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {summary}
      </button>
      {open && (
        <div className="rounded px-2.5 py-2 space-y-1.5 bg-muted/10 mb-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Why it failed</p>
            <button
              type="button"
              onClick={handleCopyError}
              className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {copied ? <Check className="h-3 w-3 text-status-success" /> : <Copy className="h-3 w-3" />} Copy
            </button>
          </div>
          <p className="text-[10px] text-status-danger bg-card border rounded p-2 max-h-32 overflow-auto whitespace-pre-wrap break-words">
            {row.errorMessage}
          </p>
        </div>
      )}
    </li>
  )
}

/** Mirrors RequestRow's layout so the loading state reads as "this exact list is loading," not a generic placeholder. */
function RequestRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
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

/**
 * The individual requests behind one provider's aggregate — "which call, how
 * long, tokens, and which FEATURE" — not just the summary count. Fetched
 * lazily, only while this provider's detail is open.
 *
 * Feature filtering is client-side, not a server refetch: the backend already
 * caps this list at 100 rows (see MAX_RECORDS in getHealthProviderRequests.ts),
 * small enough that filtering the already-fetched page is both simpler and
 * faster than round-tripping on every dropdown change, and it avoids the
 * chicken-and-egg problem of "which features exist to filter by" — that list
 * is derived from this same unfiltered fetch.
 */
function RecentRequestsList({ provider, range }: { provider: string; range: HealthRange }) {
  const { data, isLoading, isFetching, isError } = useHealthProviderRequests(provider, range)
  const [featureFilter, setFeatureFilter] = useState<string>('all')
  // isLoading only covers this provider+range combo's very first fetch —
  // switching range while a provider is already expanded shows the stale
  // list instantly with isLoading false while isFetching stays true.
  const isUpdating = isFetching && !isLoading

  const features = data
    ? Array.from(new Set(data.requests.map((r) => r.feature).filter((f): f is string => Boolean(f)))).sort()
    : []
  const rows = data && featureFilter !== 'all' ? data.requests.filter((r) => r.feature === featureFilter) : data?.requests

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
          Recent requests{data && ` (${rows?.length ?? 0}${data.truncated ? (featureFilter === 'all' ? `+ of ${data.totalInRange}` : ' shown') : ''})`}
          {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
        </p>
        {features.length > 1 && (
          <Select value={featureFilter} onValueChange={setFeatureFilter}>
            <SelectTrigger className="h-6 w-auto text-[10px] gap-1 px-2">
              <SelectValue placeholder="All features" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All features</SelectItem>
              {features.map((f) => (
                <SelectItem key={f} value={f}>
                  {featureLabel(f)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {isLoading ? (
        <ul className="divide-y">
          {[...Array(3)].map((_, i) => (
            <RequestRowSkeleton key={i} />
          ))}
        </ul>
      ) : isError ? (
        <p className="text-xs text-muted-foreground py-2">Could not load recent requests.</p>
      ) : !data || data.requests.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">No individual requests to show for this range.</p>
      ) : !rows || rows.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">
          No requests from this feature in this range
          {data.truncated
            ? ' — among the most recent requests fetched; older matching requests, if any, may be cut off, not missing'
            : ''}
          .
        </p>
      ) : (
        <>
          <ul className={cn('divide-y max-h-64 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
            {rows.map((row) => (
              <RequestRow key={row.id} row={row} />
            ))}
          </ul>
          {data.truncated && (
            <p className="text-[10px] text-muted-foreground mt-1.5">
              {featureFilter === 'all' ? (
                <>
                  Showing the {data.requests.length} most recent of {data.totalInRange.toLocaleString()} — older
                  requests in this range are cut off, not missing.
                </>
              ) : (
                <>
                  Filtered from the {data.requests.length} most recent requests only (of{' '}
                  {data.totalInRange.toLocaleString()} total) — older matching requests may be cut off, not missing.
                </>
              )}
            </p>
          )}
        </>
      )}
    </div>
  )
}

function TypeStatRow({ stat, tokensSampleCapped }: { stat: ProviderTypeStats; tokensSampleCapped?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded border bg-card px-3 py-2 text-xs">
      <span className="font-medium text-foreground">{typeLabel(stat.modelType)}</span>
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
        <span className="text-sm font-semibold text-foreground">{providerLabel(p.provider)}</span>
        <DependencyStatusBadge state={p.state} label={badgeLabel(p)} />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close details"
        className="rounded p-1 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )

  if (p.total === 0) {
    return (
      <div className="rounded border bg-card/50 px-4 py-4">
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
    <div className="rounded border bg-card/50 px-4 py-4 space-y-3">
      {header}
      {/* lg:, not sm: — see the identical note in EndpointHealthTable.tsx: a
          global rule forces any `grid-cols-2` element to stay 2-column below
          768px, which would silently defeat `sm:grid-cols-4`. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile
          label="Requests"
          value={p.total.toLocaleString()}
          sub={`${succeeded} succeeded`}
          info="Every settled or failed generation through this provider in the selected range — includes both direct model runs and published AI-app runs."
        />
        <StatTile
          label="Failed"
          value={failed.toLocaleString()}
          sub={`${(p.failureRate * 100).toFixed(0)}% of requests`}
          tone={failed > 0 ? 'critical' : 'neutral'}
          info="Requests that came back as an error rather than a result. Expand a row in Recent requests below to see the actual reason."
        />
        {/* Only meaningful for a single generation type — mixed types (below) get their own per-type breakdown instead. */}
        {p.byType.length <= 1 && formatLatency(p.latencyP50Ms) && (
          <StatTile
            label="Response time"
            value={`${formatLatency(p.latencyP50Ms)} p50`}
            sub={`${formatLatency(p.latencyP95Ms)} p95`}
            info="p50 is the typical (median) request; p95 is the slow-tail — the request a real user waited longest for. The provider's own reported generation time where it reports one, otherwise our measured time around the request."
          />
        )}
        {p.byType.length <= 1 && formatTokens(p.totalTokens) && (
          <StatTile
            label="Tokens used"
            value={`${formatTokens(p.totalTokens)}${p.tokensSampleCapped ? '+' : ''}`}
            sub={`${formatTokens(p.totalInputTokens)} in / ${formatTokens(p.totalOutputTokens)} out${p.tokensSampleCapped ? ' — capped sample' : ''}`}
            info="Combined input + output tokens reported by the provider across every request in this range — the raw usage number, not a cost estimate."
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
    <div className="flex items-center justify-between gap-2 rounded border bg-card/50 px-3 py-2.5">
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
      <div className="rounded border bg-card p-4 sm:p-6">
        <Skeleton className="h-4 w-24 mb-1.5" />
        <Skeleton className="h-3 w-full max-w-md mb-3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
    <div className="rounded border bg-card p-4 sm:p-6">
      <h3 className="text-sm font-semibold text-foreground mb-3">AI Provider Health</h3>
      <p className="text-[11px] text-muted-foreground mb-3">
        Shows the success rate and latency of AI providers based on actual user traffic in the selected time range. Click any provider to see detailed metrics.
      </p>
      {/* A fixed grid — cards never change size or position when one is
          selected, so opening a detail never reflows the others around it.
          The detail itself renders in one separate, full-width panel below,
          not inline inside whichever card was clicked. */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                'flex items-center justify-between gap-2 rounded border bg-card/50 px-3 py-2.5 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white',
                isOpen && 'ring-1 ring-white/50 border-white/50 bg-card/90',
                !isOpen && isBad && 'border-status-danger/30 bg-status-danger/5',
                !isOpen && isSlow && 'border-status-warning/30 bg-status-warning/5',
              )}
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs font-medium text-foreground truncate flex items-center gap-1.5">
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
              {/* Keyed by provider so switching providers remounts the detail
                  panel instead of reusing it — otherwise RecentRequestsList's
                  feature filter silently carries over from the previous
                  provider's selection. */}
              <ProviderDetail key={selected.provider} p={selected} range={range} onClose={() => setExpanded(null)} />
            </div>
          )
        )
      })()}
    </div>
  )
}
