'use client'

import { useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Clock, MailOpen, MousePointerClick, RotateCcw, Send, XCircle } from 'lucide-react'
import type { DeliveryRange, EmailStatus } from '@/app/hooks/use-health-delivery'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { humanDuration, kebabLabel } from './format'
import { Timestamp } from './Timestamp'

/** Helpers shared by the Delivery tab's email and notification sections. */

/** Median/average style duration, "—" when unknown. */
export function formatDuration(ms?: number): string {
  if (ms === undefined || ms === null || !Number.isFinite(ms)) return '—'
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 10_000) return `${(ms / 1000).toFixed(1)}s`
  return humanDuration(ms)
}

/** Gap between two lifecycle steps, e.g. "+2.1s", "+4m", "+1h 5m". */
export function formatGap(ms: number): string {
  if (!Number.isFinite(ms)) return ''
  const sign = ms < 0 ? '−' : '+'
  return `${sign}${formatDuration(Math.abs(ms))}`
}

/** "5 / 10" style rate guard: a rate is only meaningful with a non-zero denominator. */
export function safeRate(numerator: number, denominator: number): number | null {
  return denominator > 0 ? numerator / denominator : null
}

export function rangeText(range: DeliveryRange): string {
  return range === '24h' ? 'the last 24 hours' : range === '7d' ? 'the last 7 days' : 'the last 30 days'
}

/** "jo***@gmail.com" — the table shows the masked form; the full address lives only in the expanded row. */
export function maskEmail(value: string | undefined | null): string {
  if (!value) return '—'
  const at = value.lastIndexOf('@')
  if (at <= 0) return value.length <= 2 ? `${value}***` : `${value.slice(0, 2)}***`
  const local = value.slice(0, at)
  return `${local.slice(0, Math.min(2, local.length))}***${value.slice(at)}`
}

export const EMAIL_STATUS_OPTIONS: Array<{ value: EmailStatus; label: string }> = [
  { value: 'sent', label: 'Sent' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'opened', label: 'Opened' },
  { value: 'clicked', label: 'Clicked' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'complained', label: 'Complained' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'failed', label: 'Failed' },
]

/** Campaign sends are logged as "campaign:<type>"; say so, so they are not mistaken for account emails. */
export function categoryLabel(category: string): string {
  if (category.startsWith('campaign:')) return `Campaign · ${kebabLabel(category.slice('campaign:'.length))}`
  return kebabLabel(category)
}

type Tone = 'success' | 'danger' | 'warning' | 'neutral'

const TONE_CHIP: Record<Tone, string> = {
  success: 'bg-status-success/10 text-status-success border-status-success/20',
  danger: 'bg-status-danger/10 text-status-danger border-status-danger/20',
  warning: 'bg-status-warning/10 text-status-warning border-status-warning/20',
  neutral: 'bg-muted text-muted-foreground border-border',
}

export const EMAIL_STATUS_CONFIG: Record<EmailStatus, { label: string; icon: typeof Send; tone: Tone }> = {
  sent: { label: 'Sent', icon: Send, tone: 'neutral' },
  delivered: { label: 'Delivered', icon: CheckCircle2, tone: 'success' },
  opened: { label: 'Opened', icon: MailOpen, tone: 'success' },
  clicked: { label: 'Clicked', icon: MousePointerClick, tone: 'success' },
  bounced: { label: 'Bounced', icon: XCircle, tone: 'danger' },
  complained: { label: 'Complained', icon: AlertTriangle, tone: 'danger' },
  delayed: { label: 'Delayed', icon: Clock, tone: 'warning' },
  failed: { label: 'Failed', icon: XCircle, tone: 'danger' },
}

/** Icon + text chip — status is never conveyed by colour alone. */
export function StatusChip({ label, icon: Icon, tone }: { label: string; icon: React.ComponentType<{ className?: string }>; tone: Tone }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium', TONE_CHIP[tone])}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  )
}

export function CategoryPill({ category }: { category: string }) {
  return <span className="inline-block max-w-full truncate rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{categoryLabel(category)}</span>
}

export interface TimelineStepData {
  key: string
  label: string
  /** ISO timestamp; undefined while the step has not (or cannot be known to have) happened. */
  at?: string
  reached: boolean
  tone?: 'success' | 'danger' | 'neutral'
  /** Gap since the step this one followed, in ms. */
  gapMs?: number
  /** Shown instead of a timestamp, e.g. "Not recorded". */
  note?: string
}

/** A vertical lifecycle: filled dot + exact time once reached, hollow dot while pending. */
export function TimelineList({ steps }: { steps: TimelineStepData[] }) {
  return (
    <ol className="space-y-0">
      {steps.map((s, i) => (
        <li key={s.key} className="relative flex gap-3 pb-3 last:pb-0">
          {i < steps.length - 1 && <span className="absolute left-[5px] top-3 h-full w-px bg-border" aria-hidden="true" />}
          <span
            aria-hidden="true"
            className={cn(
              'relative z-10 mt-1 h-[11px] w-[11px] shrink-0 rounded-full border-2',
              !s.reached && 'border-muted-foreground/40 bg-background',
              s.reached && s.tone === 'danger' && 'border-status-danger bg-status-danger',
              s.reached && s.tone === 'neutral' && 'border-muted-foreground bg-muted-foreground',
              s.reached && (s.tone ?? 'success') === 'success' && 'border-status-success bg-status-success',
            )}
          />
          <div className="min-w-0 flex-1 text-xs">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className={cn('font-medium', s.reached ? (s.tone === 'danger' ? 'text-status-danger' : 'text-foreground') : 'text-muted-foreground')}>
                {s.label}
              </span>
              {s.reached && s.at ? (
                <Timestamp value={s.at} variant="inline" className="text-foreground" />
              ) : (
                <span className="text-muted-foreground">{s.note ?? (s.reached ? 'Time not recorded' : 'Not reached')}</span>
              )}
              {s.reached && s.gapMs !== undefined && (
                <span className="rounded bg-muted px-1.5 py-px text-[11px] tabular-nums text-muted-foreground" title="Time since the previous step">
                  {formatGap(s.gapMs)}
                </span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** Count + share-of-total bars. Bars are decoration; the numbers carry the meaning. */
export function CategoryBreakdown({ items, emptyText }: { items: Array<{ category: string; count: number }>; emptyText: string }) {
  const [showAll, setShowAll] = useState(false)
  const LIMIT = 8
  const total = items.reduce((sum, c) => sum + c.count, 0)
  if (items.length === 0 || total === 0) return <p className="py-2 text-xs text-muted-foreground">{emptyText}</p>
  const max = Math.max(...items.map((c) => c.count))
  const visible = showAll ? items : items.slice(0, LIMIT)
  return (
    <div>
      <ul className="space-y-2">
        {visible.map((c) => (
          <li key={c.category} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-x-3 text-xs sm:grid-cols-[minmax(0,14rem)_1fr_auto]">
            <span className="truncate text-foreground" title={c.category}>
              {categoryLabel(c.category)}
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <span className="block h-full rounded-full bg-primary/60" style={{ width: `${Math.max(2, (c.count / max) * 100)}%` }} />
            </span>
            <span className="text-right tabular-nums text-muted-foreground">
              <span className="font-medium text-foreground">{c.count.toLocaleString()}</span> · {((c.count / total) * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
      {items.length > LIMIT && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          aria-expanded={showAll}
          className="mt-2 rounded text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {showAll ? 'Show fewer' : `Show all ${items.length} categories`}
        </button>
      )}
    </div>
  )
}

export function CategoryBreakdownSkeleton() {
  return (
    <div className="space-y-2" aria-hidden="true">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="grid grid-cols-[10rem_1fr_5rem] items-center gap-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-2 w-full rounded-full" />
          <Skeleton className="ml-auto h-3 w-14" />
        </div>
      ))}
    </div>
  )
}

/** Shared card with a titled header, used by every block of the tab so spacing and hierarchy are uniform. */
export function SectionCard({ title, icon: Icon, aside, children, className }: { title: string; icon?: React.ComponentType<{ className?: string }>; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('space-y-4 rounded border bg-card p-4 sm:p-6', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          {Icon && <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
          {title}
        </h3>
        {aside && <div className="text-xs text-muted-foreground">{aside}</div>}
      </div>
      {children}
    </section>
  )
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h4 className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{children}</h4>
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="space-y-2 rounded border border-status-danger/20 bg-status-danger/5 p-5 text-center">
      <XCircle className="mx-auto h-5 w-5 text-status-danger" aria-hidden="true" />
      <p className="text-sm font-medium text-foreground">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1 rounded text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <RotateCcw className="h-3 w-3" aria-hidden="true" /> Try again
      </button>
    </div>
  )
}

export function EmptyBlock({ icon: Icon, title, hint }: { icon: React.ComponentType<{ className?: string }>; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded border border-dashed bg-muted/20 px-4 py-8 text-center">
      <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
      <p className="text-sm font-medium text-foreground">{title}</p>
      {hint && <p className="max-w-md text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/** Label/value pair for the expanded row's detail grid. */
export function Detail({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="mb-0.5 text-[11px] text-muted-foreground">{label}</dt>
      <dd className="break-words text-xs text-foreground">{children}</dd>
    </div>
  )
}
