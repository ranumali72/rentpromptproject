'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, Loader2, RefreshCw } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { browserTimeZone } from '@/lib/wallet/filters'
import { fmtJoules, fmtKpi, fmtPct, fmtSigned, friendlyError, type HttpErrorLike } from '@/lib/wallet/format';
import { Coin } from '../admin/ui'

const subscribeNever = () => () => {}

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'muted'

const TONE: Record<Tone, string> = {
  ok: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
  warn: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  bad: 'border-red-500/30 bg-red-500/10 text-red-400',
  info: 'border-sky-500/25 bg-sky-500/10 text-sky-300',
  muted: 'border-border bg-muted text-muted-foreground',
}

/** A status chip. It always carries TEXT (and usually an icon), so meaning never depends on colour alone. */
export function StatusPill({ tone, children, icon: Icon, className }: { tone: Tone; children: ReactNode; icon?: ComponentType<{ className?: string }>; className?: string }) {
  return (
    <span className={cn('inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold', TONE[tone], className)}>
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
    <div role="group" aria-label={label} data-export-hide className="max-w-full overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="inline-flex w-max gap-0.5 rounded-lg border bg-[hsl(var(--card))] p-0.5">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              'whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-xs',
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
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className={cn('mt-0.5 break-words text-sm', mono && 'font-mono text-xs')}>{children}</dd>
    </div>
  )
}

// ── Shared wallet primitives ────────────────────────────────────

/** A heading above a group of KPI tiles, with a one-line note saying what the group covers. */
export function SectionHeader({ title, note, right }: { title: string; note?: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
      <div className="min-w-0">
        <h3 className="!text-sm font-semibold">{title}</h3>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </div>
      {right}
    </div>
  )
}

const UPDATING_KEYFRAMES = '@keyframes wallet-updating{0%{transform:translateX(-100%)}100%{transform:translateX(350%)}}'

/** A 2px indeterminate bar. The keyframes ship with it (a scoped style tag) so no Tailwind config change is needed. */
export function UpdatingBar({ active, className }: { active: boolean; className?: string }) {
  if (!active) return null
  return (
    <div className={cn('pointer-events-none relative h-0.5 w-full overflow-hidden rounded-full bg-primary/15', className)} role="presentation" aria-hidden>
      <style>{UPDATING_KEYFRAMES}</style>
      <div className="h-full w-1/3 rounded-full bg-primary" style={{ animation: 'wallet-updating 1.1s ease-in-out infinite' }} />
    </div>
  )
}

/** Wraps data that belongs to previous filters: dims it, blocks clicks, and shows a bar along the top edge. */
export function BusyRegion({ busy, children, className }: { busy: boolean; children: ReactNode; className?: string }) {
  return (
    <div aria-busy={busy} className={cn('relative transition-opacity duration-200', busy && 'pointer-events-none opacity-50', className)}>
      {busy && <UpdatingBar active className="absolute inset-x-0 top-0 z-10" />}
      {children}
    </div>
  )
}

/**
 * A small (i) button with a plain-English explanation. A mouse hovering it (or the box) opens it and moving away closes it; a click,
 * a tap or the keyboard (Enter) pins it open so it also works on touch screens. Esc or a click elsewhere closes it. The box is kept
 * inside the screen on small devices.
 */
export function InfoTip({ label, title, children, className }: { label: string; title?: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const pinned = useRef(false)
  const byHover = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const cancel = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  const hoverOpen = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    cancel()
    if (!open) byHover.current = true
    setOpen(true)
  }
  const hoverClose = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || pinned.current) return
    cancel()
    timer.current = setTimeout(() => setOpen(false), 150)
  }
  useEffect(() => cancel, [])

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          pinned.current = false
          byHover.current = false
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`What does ${label} mean?`}
          onPointerEnter={hoverOpen}
          onPointerLeave={hoverClose}
          onClick={(e) => {
            // A click on an already hover-opened box pins it instead of toggling it shut.
            if (open && byHover.current) {
              e.preventDefault()
              pinned.current = true
              byHover.current = false
            }
          }}
          className={cn('inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary', className)}
        >
          <Info className="h-4 w-4" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={8}
        onPointerEnter={hoverOpen}
        onPointerLeave={hoverClose}
        className="z-50 max-h-[min(24rem,var(--radix-popover-content-available-height))] w-80 max-w-[calc(100vw-1rem)] overflow-y-auto whitespace-normal p-3 text-sm sm:p-4"
      >
        {title && <p className="mb-1.5 text-sm font-semibold">{title}</p>}
        <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
      </PopoverContent>
    </Popover>
  )
}

/** Numbered steps for use inside an InfoTip. */
export function InfoSteps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="space-y-1.5">
      {items.map((x, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground" aria-hidden>
            {i + 1}
          </span>
          <span className="min-w-0 text-foreground/90">{x}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Same card as the shared Panel, with an (i) explanation beside the heading. (The shared Panel only takes a text title and is used
 * by other admin tabs, so it is left alone.)
 */
export function InfoPanel({
  title,
  description,
  info,
  infoTitle,
  right,
  children,
  className,
  bodyClassName,
}: {
  title: string
  description?: string
  info?: ReactNode
  infoTitle?: string
  right?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm', className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 border-b px-3 py-3 sm:px-4">
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <span className="min-w-0 break-words">{title}</span>
            {info && (
              <InfoTip label={title} title={infoTitle ?? title}>
                {info}
              </InfoTip>
            )}
          </h3>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        {right && <div className="flex max-w-full shrink-0 items-center gap-3">{right}</div>}
      </header>
      <div className={cn('min-h-0 flex-1', bodyClassName ?? 'p-3 sm:p-4')}>{children}</div>
    </section>
  )
}

/** One headline number. Plain-English label, the value, and one line saying what it means. No trend arrows. */
export function KpiTile({
  label,
  value,
  unit = 'joules',
  meaning,
  info,
  loading,
  tone,
  extra,
  icon: Icon,
}: {
  label: string
  value: number
  unit?: 'joules' | 'count'
  meaning: string
  info?: string
  loading?: boolean
  tone?: Tone
  extra?: ReactNode
  /** A small glyph in a soft chip at the top-right: makes a row of tiles scannable at a glance. */
  icon?: ComponentType<{ className?: string }>
}) {
  const exact = unit === 'joules' ? `${fmtJoules(value, 6)} Joules` : fmtJoules(value, 0)
  const valueTone = tone === 'bad' ? 'text-red-400' : tone === 'warn' ? 'text-amber-400' : tone === 'ok' ? 'text-emerald-400' : ''
  return (
    <div className="relative min-w-0 overflow-hidden rounded-xl border bg-[hsl(var(--card))] p-3 shadow-sm transition-shadow hover:shadow-md sm:p-5" title={`${label}: ${exact}`}>
      <span aria-hidden className={cn('absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r to-transparent', tone === 'bad' ? 'from-red-400/70' : tone === 'warn' ? 'from-amber-400/70' : tone === 'ok' ? 'from-emerald-400/70' : 'from-primary/60')} />
      <div className="flex items-center gap-1">
        <p className="min-w-0 flex-1 text-sm font-medium text-muted-foreground">{label}</p>
        {info && <InfoTip label={label}>{info}</InfoTip>}
        {Icon && (
          <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-1.5 flex min-h-8 items-center gap-1.5">
        {loading ? (
          <Shimmer className="h-8 w-28" />
        ) : (
          <>
            <span className={cn('text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl', valueTone)} aria-label={`${label}: ${exact}`} title={exact}>
              {unit === 'joules' ? fmtKpi(value) : fmtJoules(value, 0)}
            </span>
            {unit === 'joules' && (
              <>
                <Coin className="h-5 w-5" />
                <span className="sr-only">Joules</span>
              </>
            )}
          </>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{meaning}</p>
      {extra && !loading && <div className="mt-1 text-xs text-muted-foreground">{extra}</div>}
    </div>
  )
}

/** A ranked list as HTML bars: label, value and share on one line, a 6px bar scaled to the largest value beneath. */
export function RankBars({ items, color, max = 6, emptyText }: { items: { name: string; value: number }[]; color: string; max?: number; emptyText: string }) {
  const rows = items.filter((i) => Number.isFinite(i.value) && i.value > 0).sort((a, b) => b.value - a.value)
  if (!rows.length) return <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>
  const total = rows.reduce((s, r) => s + r.value, 0)
  const top = rows.slice(0, max)
  const rest = rows.slice(max)
  const shown = rest.length ? [...top, { name: `Other (${rest.length} ${rest.length === 1 ? 'category' : 'categories'})`, value: rest.reduce((s, r) => s + r.value, 0) }] : top
  const biggest = Math.max(...shown.map((r) => r.value))
  return (
    <ul className="!space-y-3">
      {shown.map((r) => (
        <li key={r.name} className="min-w-0" title={`${r.name}: ${fmtJoules(r.value, 6)} Joules`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 break-words">{r.name}</span>
            <span className="shrink-0 tabular-nums">
              {fmtJoules(r.value, 2)} <span className="text-xs text-muted-foreground">{fmtPct(r.value, total, 0)}</span>
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="h-full rounded-full" style={{ width: `${Math.max(2, (r.value / biggest) * 100)}%`, backgroundColor: color }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** The wallet's page tabs: a real tablist with arrow-key navigation, scrolling sideways on a phone with the active tab kept in view. */
export function WalletTabs<T extends string>({
  value,
  options,
  onChange,
  label = 'Wallet sections',
  idPrefix = 'wallet',
}: {
  value: T
  options: readonly { id: T; label: string; badge?: ReactNode; icon?: ComponentType<{ className?: string }> }[]
  onChange: (v: T) => void
  label?: string
  idPrefix?: string
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  useEffect(() => {
    refs.current[value]?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
  }, [value])

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % options.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + options.length) % options.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = options.length - 1
    if (next < 0) return
    e.preventDefault()
    onChange(options[next].id)
    refs.current[options[next].id]?.focus()
  }

  return (
    <div className="max-w-full overflow-x-auto overscroll-x-contain border-b [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div role="tablist" aria-label={label} className="flex w-max min-w-full gap-1">
        {options.map((o, i) => {
          const active = o.id === value
          return (
            <button
              key={o.id}
              ref={(el) => {
                refs.current[o.id] = el
              }}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${o.id}`}
              aria-selected={active}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(o.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                '-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                active ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                {o.icon && <o.icon className="h-4 w-4 shrink-0" />}
                {o.label}
                {o.badge}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
