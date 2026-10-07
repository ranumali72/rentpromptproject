'use client'

import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, HelpCircle, OctagonAlert, RotateCcw } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  useHealthCoverage,
  type CoverageRange,
  type CoverageState,
  type PaymentKind,
} from '@/app/hooks/use-health-coverage'
import { formatLatency, formatMs, formatPct, formatTokens, humanDuration, kebabLabel } from './format'
import { timeAgo } from './timeAgo'
import { formatLocalDateTime } from './format'

const STATE_STYLE: Record<CoverageState, { label: string; icon: typeof CheckCircle2; className: string }> = {
  healthy: { label: 'Healthy', icon: CheckCircle2, className: 'bg-status-success/10 text-status-success border-status-success/20' },
  degraded: { label: 'Degraded', icon: AlertTriangle, className: 'bg-status-warning/10 text-status-warning border-status-warning/20' },
  unhealthy: { label: 'Unhealthy', icon: OctagonAlert, className: 'bg-status-danger/10 text-status-danger border-status-danger/20' },
  unknown: { label: 'No data', icon: HelpCircle, className: 'bg-muted text-muted-foreground border-border' },
}

function StatePill({ state }: { state: CoverageState }) {
  const s = STATE_STYLE[state] ?? STATE_STYLE.unknown
  const Icon = s.icon
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap', s.className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {s.label}
    </span>
  )
}

function Card({
  title,
  state,
  reasons,
  error,
  empty,
  children,
}: {
  title: string
  state: CoverageState
  reasons?: string[]
  error?: string
  /** Shown when the section has no data yet. */
  empty: string
  children?: ReactNode
}) {
  const s = STATE_STYLE[state] ?? STATE_STYLE.unknown
  return (
    <section
      aria-label={title}
      className={cn(
        'rounded border bg-card p-4 sm:p-5 space-y-3 min-w-0',
        state === 'unhealthy' && 'border-status-danger/30',
        state === 'degraded' && 'border-status-warning/30',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <StatePill state={state} />
      </div>
      {error ? (
        <p className="text-xs text-status-warning">Could not read this section ({error}). Its state is unknown, not healthy.</p>
      ) : state === 'unknown' ? (
        <p className="text-xs text-muted-foreground">{empty}</p>
      ) : (
        <>
          {reasons && reasons.length > 0 && (
            <ul className={cn('list-disc pl-4 text-xs space-y-0.5', s.className.split(' ').find((c) => c.startsWith('text-')))}>
              {reasons.map((r, i) => (
                <li key={i} className="break-words">
                  {r}
                </li>
              ))}
            </ul>
          )}
          {children}
        </>
      )}
    </section>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'bad' }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('text-sm font-semibold tabular-nums', tone === 'bad' ? 'text-status-danger' : 'text-foreground')}>{value}</p>
    </div>
  )
}

function MiniTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  if (rows.length === 0) return null
  return (
    <div className="overflow-x-auto rounded border">
      <table className="w-full text-xs">
        <thead className="bg-muted/30 text-muted-foreground">
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={cn('px-2.5 py-1.5 font-medium', i === 0 ? 'text-left' : 'text-right')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className="border-t">
              {r.map((c, ci) => (
                <td key={ci} className={cn('px-2.5 py-1.5 tabular-nums', ci === 0 ? 'text-left break-all' : 'text-right')}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const BAD_OUTCOMES = new Set(['signature_invalid', 'amount_mismatch', 'failed', 'error', 'unhandled'])

function PaymentKindBlock({ label, kind }: { label: string; kind?: PaymentKind }) {
  if (!kind || kind.total === 0) return null
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">
        {label}: {kind.total.toLocaleString()} · {formatPct(kind.successRate ?? (kind.total ? kind.ok / kind.total : undefined))} ok
      </p>
      <MiniTable
        head={['Gateway / product', 'Outcome', 'Count', 'p95']}
        rows={kind.rows.slice(0, 12).map((r) => [
          `${r.gateway ?? '?'} / ${r.product ?? '?'}`,
          <span key="o" className={cn(r.outcome && BAD_OUTCOMES.has(r.outcome) && 'text-status-danger font-medium')}>
            {r.outcome ?? '—'}
          </span>,
          r.count.toLocaleString(),
          formatLatency(r.p95Ms) ?? '—',
        ])}
      />
    </div>
  )
}

/** Web-vital thresholds (good, poor) — Google's published boundaries; CLS is unitless. Mirrors WEB_VITAL_THRESHOLDS on the backend (which uses its own degraded/unhealthy cut-offs that are the same numbers). */
const VITAL_THRESHOLDS: Record<string, [number, number]> = {
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
  FCP: [1800, 3000],
  TTFB: [800, 1800],
}

function vitalRating(name: string, p75?: number): { label: string; className: string } {
  const t = VITAL_THRESHOLDS[name]
  if (p75 === undefined || !t) return { label: 'n/a', className: 'text-muted-foreground' }
  if (p75 <= t[0]) return { label: 'Good', className: 'text-status-success' }
  if (p75 <= t[1]) return { label: 'Needs improvement', className: 'text-status-warning' }
  return { label: 'Poor', className: 'text-status-danger' }
}

function fmtVital(name: string, v?: number): string {
  if (v === undefined) return '—'
  return name === 'CLS' ? v.toFixed(3) : formatMs(v)
}

function Rating({ name, p75 }: { name: string; p75?: number }) {
  const r = vitalRating(name, p75)
  return (
    <span className={cn('font-medium', r.className)}>
      {fmtVital(name, p75)} · {r.label}
    </span>
  )
}

export function PlatformTab({ range }: { range: CoverageRange }) {
  const { data, isPending, isError, refetch, isFetching } = useHealthCoverage(range)

  if (isError) {
    return (
      <div className="rounded border border-status-danger/20 bg-status-danger/5 p-6 text-center space-y-2">
        <p className="text-sm font-medium text-foreground">Could not load platform coverage.</p>
        <button onClick={() => refetch()} className="text-xs text-primary hover:underline inline-flex items-center gap-1">
          <RotateCcw className="h-3 w-3" aria-hidden="true" /> Try again
        </button>
      </div>
    )
  }
  if (isPending || !data) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded" />
        ))}
      </div>
    )
  }

  const { payments, jobs, agents, ai, email, whatsapp, runtime, webVitals } = data
  const afterDeploy = 'No data yet — this appears after the instrumented backend is deployed and the first events arrive.'

  return (
    <div className={cn('space-y-4 transition-opacity', isFetching && 'opacity-80')}>
      <p className="text-xs text-muted-foreground">
        Counters are bucketed per hour, so “1h” covers the current and previous clock hour. Generated {formatLocalDateTime(data.generatedAt)}.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Payments" state={payments.state} reasons={payments.reasons} error={payments.error} empty={afterDeploy}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Verify success" value={formatPct(payments.verify?.successRate)} />
            <Stat label="Checkouts started" value={(payments.init?.total ?? 0).toLocaleString()} />
            <Stat label="Stuck orders" value={payments.stuckOrders == null ? '—' : String(payments.stuckOrders)} tone={payments.stuckOrders ? 'bad' : undefined} />
            <Stat label="Abandoned" value={payments.abandonedCheckouts == null ? '—' : String(payments.abandonedCheckouts)} />
          </div>
          {payments.stuckOrdersError && <p className="text-xs text-status-warning">Stuck-order probe failed: {payments.stuckOrdersError}</p>}
          <PaymentKindBlock label="Verifications" kind={payments.verify} />
          <PaymentKindBlock label="Webhooks" kind={payments.webhook} />
          <PaymentKindBlock label="Checkout init" kind={payments.init} />
        </Card>

        <Card title="Scheduled jobs" state={jobs.state} reasons={jobs.reasons} error={jobs.error} empty="No job runs recorded yet — freshness appears after the first scheduled run post-deploy.">
          <MiniTable
            head={['Task', 'Last success', 'Status']}
            rows={(jobs.tasks ?? []).map((t) => [
              t.task,
              t.lastSuccessAt ? timeAgo(t.lastSuccessAt) : 'never recorded',
              t.overdue === true ? <span key="s" className="text-status-danger font-medium">Overdue</span> : t.overdue === null ? 'Unknown' : 'On time',
            ])}
          />
        </Card>

        <Card title="Agents" state={agents.state} reasons={agents.reasons} error={agents.error} empty={afterDeploy}>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Runs" value={(agents.runs ?? 0).toLocaleString()} />
            <Stat label="Success" value={formatPct(agents.successRate)} />
            <Stat label="p95" value={formatLatency(agents.p95Ms) ?? '—'} />
          </div>
          <MiniTable
            head={['Agent / tool', 'Calls', 'Failed', 'p95']}
            rows={(agents.tools ?? []).slice(0, 12).map((t) => [
              `${t.agent} / ${t.tool}`,
              t.calls.toLocaleString(),
              <span key="f" className={cn(t.failed > 0 && 'text-status-danger font-medium')}>
                {t.failed} ({formatPct(t.failureRate, 0)})
              </span>,
              formatLatency(t.p95Ms) ?? '—',
            ])}
          />
        </Card>

        <Card title="AI calls" state={ai.state} reasons={ai.reasons} error={ai.error} empty={afterDeploy}>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Calls" value={(ai.total ?? 0).toLocaleString()} />
            <Stat label="Failure rate" value={formatPct(ai.failureRate)} tone={(ai.failureRate ?? 0) > 0.1 ? 'bad' : undefined} />
            <Stat label="Failed" value={(ai.failed ?? 0).toLocaleString()} />
          </div>
          <MiniTable
            head={['Provider / model', 'Calls', 'Failed', 'p95', 'Tokens', ...((ai.byProviderModel ?? []).some((r) => r.costUsd !== undefined) ? ['Cost'] : [])]}
            rows={(ai.byProviderModel ?? []).slice(0, 15).map((r) => {
              const showCost = (ai.byProviderModel ?? []).some((x) => x.costUsd !== undefined)
              return [
                `${r.provider ?? '?'} / ${r.model ?? '?'}`,
                r.calls.toLocaleString(),
                <span key="f" className={cn(r.failed > 0 && 'text-status-danger font-medium')}>
                  {r.failed} ({formatPct(r.failureRate, 0)})
                </span>,
                formatLatency(r.p95Ms) ?? '—',
                formatTokens(r.tokens) ?? '—',
                ...(showCost ? [r.costUsd !== undefined ? `$${r.costUsd.toFixed(2)}` : '—'] : []),
              ]
            })}
          />
          {(ai.rejectedProviderRecords?.length ?? 0) > 0 && (
            <p className="text-xs text-status-warning">
              Dropped for unknown provider: {ai.rejectedProviderRecords!.map((r) => `${r.provider ?? '?'} (${r.count})`).join(', ')}
            </p>
          )}
        </Card>

        <Card title="Email" state={email.state} reasons={email.reasons} error={email.error} empty={afterDeploy}>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Attempts" value={(email.total ?? 0).toLocaleString()} />
            <Stat label="Failed" value={(email.failed ?? 0).toLocaleString()} tone={(email.failed ?? 0) > 0 ? 'bad' : undefined} />
            <Stat label="Failure rate" value={formatPct(email.failureRate)} />
          </div>
          <MiniTable
            head={['Source / category', 'Attempts', 'Failed']}
            rows={(email.byCategory ?? []).map((c) => [kebabLabel(c.category), c.attempts.toLocaleString(), String(c.failed)])}
          />
        </Card>

        <Card title="WhatsApp" state={whatsapp.state} reasons={whatsapp.reasons} error={whatsapp.error} empty={afterDeploy}>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Sends" value={(whatsapp.total ?? 0).toLocaleString()} />
            <Stat label="Failed" value={(whatsapp.failed ?? 0).toLocaleString()} tone={(whatsapp.failed ?? 0) > 0 ? 'bad' : undefined} />
            <Stat label="Failure rate" value={formatPct(whatsapp.failureRate)} />
          </div>
          <MiniTable
            head={['Provider / category', 'Sends', 'Failed', 'p95']}
            rows={(whatsapp.byCategory ?? []).map((c) => [`${c.provider ?? '?'} / ${kebabLabel(c.category)}`, c.sends.toLocaleString(), String(c.failed), formatLatency(c.p95Ms) ?? '—'])}
          />
        </Card>

        <Card title="Runtime" state={runtime.state} reasons={runtime.reasons} error={runtime.error} empty={afterDeploy}>
          <MiniTable
            head={['Instance', 'Event-loop p99', 'Heap (avg/max MB)', 'RSS (avg/max MB)', 'Starts']}
            rows={(runtime.instances ?? []).map((i) => [
              i.instance,
              <span key="e" className={cn((i.eventLoopP99Ms ?? 0) > 200 && 'text-status-warning font-medium')}>{formatMs(i.eventLoopP99Ms)}</span>,
              `${i.heapUsedMbAvg ?? '—'} / ${i.heapUsedMbMax ?? '—'}`,
              `${i.rssMbAvg ?? '—'} / ${i.rssMbMax ?? '—'}`,
              i.starts !== undefined ? `${i.starts}` : '—',
            ])}
          />
          {runtime.thisProcess && (
            <p className="text-xs text-muted-foreground">
              Answering process {runtime.thisProcess.instance}: up {humanDuration(runtime.thisProcess.uptimeSeconds * 1000)}, started {formatLocalDateTime(runtime.thisProcess.processStartedAt)}. More than one start in the range means a restart.
            </p>
          )}
        </Card>

        <Card title="Web Vitals (p75)" state={webVitals.state} reasons={webVitals.reasons} error={webVitals.error} empty="No field data yet — it appears once browsers start sending vitals after the frontend deploy (sampled, so allow some traffic).">
          <MiniTable
            head={['Metric', 'Samples', 'p75']}
            rows={(webVitals.metrics ?? []).map((m) => [m.name, m.samples.toLocaleString(), <Rating key="r" name={m.name} p75={m.p75} />])}
          />
          <MiniTable
            head={['Page / metric', 'Samples', 'p75']}
            rows={(webVitals.pages ?? []).slice(0, 15).map((p) => [`${p.page} · ${p.name}`, p.samples.toLocaleString(), <Rating key="r" name={p.name} p75={p.p75} />])}
          />
          <p className="text-xs text-muted-foreground">Good / needs improvement / poor use Google&apos;s Core Web Vitals thresholds. Metrics need 20+ samples to be judged.</p>
        </Card>
      </div>
    </div>
  )
}
