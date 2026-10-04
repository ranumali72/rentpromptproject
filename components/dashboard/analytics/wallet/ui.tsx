'use client'

import { useSyncExternalStore, type ComponentType, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, Loader2, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { browserTimeZone } from '@/lib/wallet/filters'
import { fmtJoules, fmtSigned, friendlyError, type HttpErrorLike } from '@/lib/wallet/format';
import { Coin } from '../admin/ui'

const subscribeNever = () => () => {}

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'muted'

const TONE: Record<Tone, string> = {
  ok: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
  warn: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  bad: 'border-red-500/30 bg-red-500/10 text-red-400',
  info: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-300',
  muted: 'border-border bg-muted text-muted-foreground',
}

/** A status chip. It always carries TEXT (and usually an icon), so meaning never depends on colour alone. */
export function StatusPill({ tone, children, icon: Icon, className }: { tone: Tone; children: ReactNode; icon?: ComponentType<{ className?: string }>; className?: string }) {
  return (
    <span className={cn('inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold', TONE[tone], className)}>
      {Icon && <Icon className="h-3 w-3 shrink-0" aria-hidden />}
      <span className="truncate">{children}</span>
    </span>
  )
}

export const StatusIcon = { ok: CheckCircle2, warn: AlertTriangle, bad: AlertTriangle, info: Info, muted: Info } as const

/** The viewer's time zone, resolved after mount so server and browser HTML agree (the server does not know the viewer's zone). */
export function useTimeZone(): { tz: string; ready: boolean } {
  // useSyncExternalStore renders the server snapshot during hydration, then the browser's zone — no mismatch, no effect.
  const tz = useSyncExternalStore(subscribeNever, browserTimeZone, () => '')
  return { tz: tz || 'UTC', ready: tz !== '' }
}

/** A row of mutually exclusive choices that scrolls sideways on a narrow screen instead of wrapping or overflowing the page. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  size = 'md',
}: {
  value: T
  options: readonly { id: T; label: string }[]
  onChange: (v: T) => void
  label: string
  size?: 'sm' | 'md'
}) {
  return (
    <div role="group" aria-label={label} className="max-w-full overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="inline-flex w-max gap-0.5 rounded-lg border bg-card p-0.5">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              'whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
              value === o.id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** A failed request, in words an admin can act on, with a retry. Never shows server internals. */
export function ErrorNote({ error, what, onRetry, className }: { error: unknown; what?: string; onRetry?: () => void; className?: string }) {
  return (
    <div role="alert" className={cn('flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300', className)}>
      <span className="flex min-w-0 items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span className="break-words">{friendlyError(error as HttpErrorLike, what)}</span>
      </span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
          <RefreshCw className="h-3 w-3" aria-hidden /> Retry
        </button>
      )}
    </div>
  )
}

/** A Joule amount with an explicit sign in text (not only colour) and the coin icon. */
export function Amount({ value, signed = false, className, digits = 2 }: { value: number; signed?: boolean; className?: string; digits?: number }) {
  const tone = !signed ? '' : value > 0 ? 'text-emerald-400' : value < 0 ? 'text-red-400' : 'text-muted-foreground'
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap font-semibold tabular-nums', tone, className)} title={`${Number(value)} Joules`}>
      {signed ? fmtSigned(value, digits) : fmtJoules(value, digits)}
      <Coin className="h-3 w-3" />
    </span>
  )
}

/** Spinner + label for an in-flight action. */
export function Busy({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground" role="status">
      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> {label}
    </span>
  )
}

/** A skeleton block with a fixed height, so content arriving does not shove the page around. */
export const Shimmer = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-lg bg-muted/50', className)} aria-hidden />

/** A small labelled value, used in detail panels. min-w-0 + break-words keep long ids from forcing horizontal scroll. */
export function Field({ label, children, mono = false }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={cn('mt-0.5 break-words text-sm', mono && 'font-mono text-xs')}>{children}</dd>
    </div>
  )
}
