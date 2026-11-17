'use client'
import Link from 'next/link'
import type { ComponentType, ReactNode } from 'react'
import { AlertTriangle, ArrowDownToLine, ArrowRight, Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { useUrlParams } from '@/app/hooks/use-analytics'

const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

/** Shared categorical palette — readable on both light and dark surfaces. */
export const PALETTE = ['#6366f1', '#22c55e', '#f59e0b', '#ec4899', '#06b6d4', '#a855f7', '#ef4444', '#64748b']

export const STATUS_COLORS = {
  approved: '#22c55e',
  pending: '#f59e0b',
  denied: '#ef4444',
  completed: '#3b82f6',
  expired: '#94a3b8',
} as const

export const Coin = ({ className = 'w-3.5 h-3.5' }: { className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`${CF}/coin-png.webp`} className={cn('inline-block object-contain', className)} alt="coins" />
)

/** 12,345 → 12.3K, 1,250,000 → 1.25M. Exact value stays available via `fmtFull`. */
export const fmtCompact = (n: number | undefined | null): string =>
  new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(Number(n) || 0)

export const fmtFull = (n: number | undefined | null, digits = 1): string =>
  (Number(n) || 0).toLocaleString(undefined, { maximumFractionDigits: digits })

export const pct = (part: number, total: number): string =>
  total > 0 ? `${Math.round((part / total) * 100)}%` : '—'

/**
 * Whole-number percentages that always add up to exactly 100 (largest-remainder rounding),
 * so a donut legend never shows 33% + 33% + 33% or 101%.
 */
export const percentShares = (values: number[]): number[] => {
  const total = values.reduce((a, v) => a + (v > 0 ? v : 0), 0)
  if (total <= 0) return values.map(() => 0)
  const raw = values.map((v) => ((v > 0 ? v : 0) / total) * 100)
  const floors = raw.map(Math.floor)
  let left = 100 - floors.reduce((a, v) => a + v, 0)
  const order = raw.map((r, i) => ({ i, rem: r - floors[i] })).sort((a, b) => b.rem - a.rem)
  for (const { i } of order) {
    if (left <= 0) break
    floors[i] += 1
    left -= 1
  }
  return floors
}

/** Short label only; the exact window (with timezone) comes from the server via `windowText`. */
export const rangeLabel = (range?: string): string => {
  if (!range || range === 'all') return 'All time'
  if (range === '24h') return 'Last 24 hours'
  if (range === 'custom') return 'Custom range'
  return `Last ${range.replace('d', '')} days`
}

/** Props every admin tab receives from AdminAnalyticsView. */
export interface AdminTabProps {
  stats: any
  range: string
  loading: boolean
  /** Resolved window text, e.g. "5 Oct 2026 – 6 Oct 2026 · Asia/Kolkata (00:00–24:00)". */
  windowLabel: string
  /** Selected IANA timezone. */
  tz: string
  /** Query string carrying the whole filter (range/from/to/tz) for links to detail views. */
  query: string
}

// ───────────────────────── KPI card ─────────────────────────

export interface KpiProps {
  title: string
  value: ReactNode
  sub?: ReactNode
  icon: ComponentType<{ className?: string }>
  accent?: string // tailwind text colour for the icon, e.g. 'text-indigo-500'
  tint?: string // tailwind bg colour for the chip, e.g. 'bg-indigo-500/10'
  href?: string
  /** Makes the card a button (e.g. to filter a table on the same page); `actionLabel` is its accessible name. */
  onClick?: () => void
  actionLabel?: string
  hint?: string
}

export function KpiCard({ title, value, sub, icon: Icon, accent = 'text-primary', tint = 'bg-primary/10', href, onClick, actionLabel, hint }: KpiProps) {
  const body = (
    <div
      title={hint}
      className={cn(
        'group relative h-full min-w-0 overflow-hidden rounded-xl border bg-card p-3 shadow-sm transition-all sm:p-4',
        (href || onClick) && 'hover:border-primary/40 hover:shadow-md',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-xs font-medium uppercase tracking-wide text-muted-foreground" title={title}>{title}</p>
        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', tint)}>
          <Icon className={cn('h-4 w-4', accent)} />
        </span>
      </div>
      <div className="mt-3 flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap text-2xl font-bold tabular-nums leading-none">{value}</div>
      {sub && <div className="mt-2 truncate text-xs text-muted-foreground" title={typeof sub === 'string' ? sub : undefined}>{sub}</div>}
    </div>
  )
  if (href) {
    return (
      <Link href={href} className="block h-full">
        {body}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-label={actionLabel} className="block h-full w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {body}
      </button>
    )
  }
  return body
}

/**
 * Joules that coin orders put into wallets. Newer backends split `overview.joulesIssued` into `paid` (bought with
 * money) and `promo` (bonus/coupon Joules); the headline is the paid part. Older backends only send `gmv`, which
 * includes the bonus, so it is labelled as such rather than passed off as purchases.
 */
export function JoulesIssuedKpi({ overview, windowLabel }: { overview: any; windowLabel: string }) {
  const issued = overview?.joulesIssued
  const hasSplit = issued && typeof issued.paid === 'number'
  const coinValue = (n?: number) => (
    <>
      <span title={`${fmtFull(n, 2)} J`}>{fmtCompact(n)}</span>
      <Coin className="h-4 w-4" />
    </>
  )
  if (hasSplit) {
    const promo = Number(issued.promo) || 0
    const total = typeof issued.total === 'number' ? issued.total : (Number(issued.paid) || 0) + promo
    return (
      <KpiCard
        title="Joules purchased"
        value={coinValue(issued.paid)}
        sub={<span title={`${fmtFull(promo, 2)} J bonus/promo · ${fmtFull(total, 2)} J credited in total`}>+{fmtCompact(promo)} J bonus/promo · {fmtCompact(total)} J total</span>}
        hint={`${windowLabel}. Joules bought with money in completed coin orders. Bonus and coupon Joules are shown underneath, not included.`}
        icon={ArrowDownToLine}
        accent="text-emerald-500"
        tint="bg-emerald-500/10"
      />
    )
  }
  const gmv = overview?.gmv ?? overview?.gmv30d
  return (
    <KpiCard
      title="Joules credited (incl. bonus)"
      value={coinValue(gmv)}
      sub="Completed coin orders · includes bonus/coupon Joules"
      hint={`${windowLabel}. Joules credited by completed coin orders, including bonus and coupon Joules. This is not money: see the ₹ cards for what was paid.`}
      icon={ArrowDownToLine}
      accent="text-emerald-500"
      tint="bg-emerald-500/10"
    />
  )
}

export function KpiSkeleton({ count = 4 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card p-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-7 w-20" />
          <Skeleton className="mt-3 h-3 w-28" />
        </div>
      ))}
    </>
  )
}

// ───────────────────────── Panel ─────────────────────────

export interface PanelProps {
  title: string
  description?: ReactNode
  icon?: ComponentType<{ className?: string }>
  iconClass?: string
  action?: { href: string; label?: string }
  right?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export function Panel({ title, description, icon: Icon, iconClass = 'text-primary', action, right, children, className, bodyClassName }: PanelProps) {
  return (
    <section className={cn('flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm', className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 border-b px-3 py-3 sm:px-4">
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            {Icon && <Icon className={cn('h-4 w-4 shrink-0', iconClass)} />}
            <span className="truncate">{title}</span>
          </h3>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        <div className="flex max-w-full shrink-0 items-center gap-3">
          {right}
          {action && (
            <Link
              href={action.href}
              className="flex items-center gap-1 whitespace-nowrap text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {action.label ?? 'View all'} <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </header>
      <div className={cn('min-h-0 flex-1', bodyClassName ?? 'p-3 sm:p-4')}>{children}</div>
    </section>
  )
}

export function PanelSkeleton({ height = 'h-64', className }: { height?: string; className?: string }) {
  return (
    <div className={cn('rounded-xl border bg-card p-3 sm:p-4', className)}>
      <Skeleton className="h-4 w-40" />
      <Skeleton className={cn('mt-4 w-full', height)} />
    </div>
  )
}

export function EmptyState({ text = 'No data for this period', className }: { text?: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-10 text-center text-sm text-muted-foreground', className)}>
      <Inbox className="h-5 w-5 opacity-50" />
      {text}
    </div>
  )
}

/**
 * A failed request. Never render a failure as zeros or "no data": that reads as a real (and wrong) number.
 * `onRetry` adds a retry button (pass the query's `refetch`).
 */
export function ErrorState({ text = 'Could not load this data.', onRetry, className }: { text?: string; onRetry?: () => void; className?: string }) {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-2 py-10 text-center text-sm text-destructive', className)}>
      <AlertTriangle className="h-5 w-5 opacity-70" />
      <span>{text}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Retry
        </button>
      )}
    </div>
  )
}

/**
 * Class for a widget whose query is still showing ANOTHER query's data (react-query placeholder after the window /
 * filter changed): dimmed so a number from the old window is never read as belonging to the new one. Pass
 * `isStale(query)` — a background refetch of the same data is not stale and must never dim or block clicks.
 */
export const dimWhen = (stale: boolean | undefined): string =>
  stale ? 'pointer-events-none opacity-50 transition-opacity' : 'transition-opacity'

/** Minimal shape of a react-query result this module reads (keeps ui.tsx free of a react-query import). */
export interface QueryState {
  isPending?: boolean
  isError?: boolean
  isPlaceholderData?: boolean
  isFetching?: boolean
  refetch?: () => unknown
}

/**
 * True only while the widget shows data of a DIFFERENT query key than the one requested (react-query placeholder data).
 * A background refetch of the same key (refresh, window focus, interval) keeps showing that key's own data: not stale.
 */
export const isStale = (q: QueryState | undefined): boolean => Boolean(q?.isPlaceholderData)

// ───────────────────────── Ranked list with proportional bars ─────────────────────────

export interface RankItem {
  id?: string
  name: string
  value: number
  user_name?: string | null
  /** Small grey text under the name */
  meta?: ReactNode
  /** Overrides the formatted value on the right */
  valueNode?: ReactNode
  thumbnail?: string | null
}

export function RankList({
  items,
  accent = '#6366f1',
  format = (v: number) => fmtFull(v),
  prefix = '',
  coin = false,
  linkFor,
  openUser = false,
  max = 5,
  emptyText,
}: {
  items?: RankItem[]
  accent?: string
  format?: (v: number, item: RankItem) => string
  prefix?: string
  coin?: boolean
  linkFor?: (item: RankItem) => string | null
  /** Rows are users (`id` = user id): clicking a name opens that user's activity drawer instead of their public profile. */
  openUser?: boolean
  max?: number
  emptyText?: string
}) {
  const rows = (items ?? []).slice(0, max)
  if (rows.length === 0) return <EmptyState text={emptyText} className="py-8" />
  const top = Math.max(...rows.map((r) => Math.abs(Number(r.value) || 0)), 1)
  return (
    <ol className="divide-y">
      {rows.map((r, i) => {
        const href = linkFor?.(r) ?? null
        const width = Math.max(4, (Math.abs(Number(r.value) || 0) / top) * 100)
        return (
          <li key={r.id ?? i} className="relative flex items-center gap-3 px-3 py-2.5 hover:bg-muted/40 sm:px-4">
            <span
              className="pointer-events-none absolute inset-y-1 left-0 rounded-r-md opacity-[0.08]"
              style={{ width: `${width}%`, background: accent }}
            />
            <span
              className={cn(
                'relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                i === 0 ? 'bg-amber-500/15 text-amber-600' : 'bg-muted text-muted-foreground',
              )}
            >
              {i + 1}
            </span>
            {r.thumbnail && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.thumbnail} alt="" className="relative h-8 w-8 shrink-0 rounded-md object-cover" />
            )}
            <div className="relative min-w-0 flex-1">
              {openUser && USER_ID_RE.test(String(r.id ?? '')) ? (
                <OpenUserButton userId={String(r.id)} name={r.name} />
              ) : href ? (
                <Link href={href} className="block truncate text-sm font-medium hover:text-primary hover:underline" title={r.name}>
                  {r.name}
                </Link>
              ) : (
                <span className="block truncate text-sm font-medium" title={r.name}>
                  {r.name}
                </span>
              )}
              {r.meta && <div className="truncate text-[11px] text-muted-foreground">{r.meta}</div>}
            </div>
            <div className="relative flex shrink-0 items-center gap-1 text-sm font-semibold tabular-nums" style={{ color: accent }}>
              {r.valueNode ?? (
                <>
                  {prefix}
                  {format(r.value, r)}
                  {coin && <Coin className="h-3 w-3" />}
                </>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

const USER_ID_RE = /^[a-f0-9]{24}$/

/** A leaderboard name that opens the user drawer (?user=…), which AdminAnalyticsView renders on every section. */
function OpenUserButton({ userId, name }: { userId: string; name: string }) {
  const { setParams } = useUrlParams()
  return (
    <button
      type="button"
      onClick={() => setParams({ user: userId, utab: null })}
      className="block max-w-full truncate text-left text-sm font-medium hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      title={`${name} — view activity`}
    >
      {name}
    </button>
  )
}

/** Link target for a user leaderboard row (only rows resolved to a username link out). */
export const userLink = (r: { user_name?: string | null }) => (r.user_name ? `/users/${r.user_name}` : null)
