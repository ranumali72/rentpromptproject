'use client'
import { memo, useCallback, useEffect, useRef, type ReactNode } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, CircleDashed } from 'lucide-react'
import { dateTimeInTz, dayInTz, formatDay } from '@/app/hooks/use-analytics'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { JouleAmount, SortTh } from '../tableParts'
import { EmptyState, fmtCompact, fmtFull } from '../ui'
import type { AdminUserRow, AdminUserSort } from './activityTypes'
import { EngagementDot, ProviderBadge, Sparkline, StagePill, StatusPill, UserCell } from './cells'
import { columnSort, fmtRelative, rowRef, spendLabel, type ColumnDef, type ColumnId } from './usersTable'

const HOVER_PREFETCH_MS = 150
const MUTED = <span className="text-muted-foreground">—</span>

const timeOfDay = (at: string, tz: string): string => {
  try {
    return new Intl.DateTimeFormat('en-IN', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(new Date(at))
  } catch {
    return ''
  }
}

const capitalise = (s: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : null)

/** Body of one cell; the identity column is the keyboard target (a real button), the rest is display. `hasVerifiedColumn`: the Verified column is shown, so the Status cell does not repeat it. */
function cellFor(id: ColumnId, r: AdminUserRow, tz: string, hasVerifiedColumn = false): ReactNode {
  const t = r.totals
  switch (id) {
    case 'user':
      return (
        <button type="button" aria-haspopup="dialog" className="block w-full min-w-0 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <UserCell row={r} />
        </button>
      )
    case 'provider':
      return <ProviderBadge provider={r.authProvider} />
    case 'status':
      return <StatusPill status={r.accountStatus} verified={hasVerifiedColumn ? null : r.verified} />
    case 'verified':
      if (r.verified === null) return MUTED
      return r.verified ? (
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
          Yes
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" title="Email address not verified">
          <CircleDashed className="h-3.5 w-3.5" aria-hidden />
          No
        </span>
      )
    case 'referred':
      return r.referred ? <span className="text-xs">Referred</span> : MUTED
    case 'stage':
      return <StagePill stage={r.stage} />
    case 'lastSeen':
      return (
        <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs" title={r.lastSeenAt ? dateTimeInTz(r.lastSeenAt, tz) : 'No tracked activity yet'} suppressHydrationWarning>
          <EngagementDot engagement={r.engagement} />
          {fmtRelative(r.lastSeenAt)}
        </span>
      )
    case 'activity':
      return t ? (
        <span className="inline-flex items-center gap-2">
          <Sparkline values={r.spark} />
          <span className="min-w-[2.5rem] text-xs tabular-nums text-muted-foreground" title={`${fmtFull(t.events, 0)} events in total`}>
            {fmtCompact(t.events)}
          </span>
        </span>
      ) : (
        MUTED
      )
    case 'signedUp':
      // Date and time: within a short window (24 h, 7 d) the time of day is what tells signups apart.
      return r.signedUpAt ? (
        <span className="whitespace-nowrap text-xs" title={dateTimeInTz(r.signedUpAt, tz)} suppressHydrationWarning>
          {formatDay(dayInTz(r.signedUpAt, tz))}{' '}
          <span className="ml-1 text-muted-foreground">{timeOfDay(r.signedUpAt, tz)}</span>
        </span>
      ) : (
        MUTED
      )
    case 'runs':
      return t ? (
        <span className="tabular-nums" title={t.runFails ? `${fmtFull(t.runFails, 0)} failed` : undefined}>
          {fmtFull(t.runs, 0)}
        </span>
      ) : (
        MUTED
      )
    case 'spend':
      return t ? <span className="tabular-nums">{spendLabel(t)}</span> : MUTED
    case 'balance':
      return r.balance === null ? MUTED : <JouleAmount value={r.balance} />
    case 'lastLogin':
      return <span className="whitespace-nowrap text-xs" title={r.lastLoginAt ? dateTimeInTz(r.lastLoginAt, tz) : undefined} suppressHydrationWarning>{fmtRelative(r.lastLoginAt)}</span>
    case 'logins':
      return r.loginCount === null ? MUTED : <span className="tabular-nums">{fmtFull(r.loginCount, 0)}</span>
    case 'country':
      return r.country ? <span className="text-xs">{r.country}</span> : MUTED
    case 'device':
      return r.device ? <span className="text-xs">{capitalise(r.device)}</span> : MUTED
  }
}

const UserRow = memo(function UserRow({
  row,
  columns,
  tz,
  selected,
  onOpen,
  onHover,
  onLeave,
}: {
  row: AdminUserRow
  columns: ColumnDef[]
  tz: string
  selected: boolean
  onOpen: (ref: string) => void
  onHover: (ref: string) => void
  onLeave: () => void
}) {
  const ref = rowRef(row)
  const hasVerifiedColumn = columns.some((c) => c.id === 'verified')
  return (
    <tr
      aria-current={selected ? 'true' : undefined}
      onClick={() => onOpen(ref)}
      onMouseEnter={() => onHover(ref)}
      onMouseLeave={onLeave}
      onFocus={() => onHover(ref)}
      onBlur={onLeave}
      className={cn('h-14 cursor-pointer transition-colors hover:bg-muted/50', selected && 'bg-primary/5 shadow-[inset_2px_0_0_hsl(var(--primary))] hover:bg-primary/10')}
    >
      {columns.map((c) => (
        <td key={c.id} className={cn('px-3 py-2', c.id === 'user' ? 'max-w-[280px]' : 'whitespace-nowrap', c.align === 'right' && 'text-right')}>
          {cellFor(c.id, row, tz, hasVerifiedColumn)}
        </td>
      ))}
    </tr>
  )
})

export function UsersTable({
  rows,
  columns,
  sort,
  onSort,
  selectedRef,
  tz,
  loading,
  onOpen,
  onPrefetch,
  emptyText,
  allowedSorts,
}: {
  /** Orderings the current period supports; other sortable headers are shown as plain headers. */
  allowedSorts?: readonly AdminUserSort[]
  rows: AdminUserRow[]
  columns: ColumnDef[]
  sort: AdminUserSort
  onSort: (sort: AdminUserSort) => void
  selectedRef: string | null
  tz: string
  loading: boolean
  onOpen: (ref: string) => void
  onPrefetch: (ref: string) => void
  emptyText: string
}) {
  // Hover/focus prefetch is debounced so sweeping the pointer down the table does not fire a request per row.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onLeave = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])
  const onHover = useCallback(
    (ref: string) => {
      onLeave()
      timer.current = setTimeout(() => onPrefetch(ref), HOVER_PREFETCH_MS)
    },
    [onLeave, onPrefetch],
  )
  useEffect(() => onLeave, [onLeave])

  return (
    <table className="w-full min-w-[760px] text-sm">
      <caption className="sr-only">Users and visitors. Select a row to open their activity.</caption>
      <thead className="border-b bg-muted/40">
        <tr>
          {columns.map((c) => {
            const cs = columnSort(c, sort)
            const s = cs && (!allowedSorts || allowedSorts.includes(cs.next)) ? cs : null
            return <SortTh key={c.id} label={c.label} align={c.align} sort={s?.aria} onSort={s ? () => onSort(s.next) : undefined} className={c.id === 'user' ? 'pl-3' : undefined} />
          })}
        </tr>
      </thead>
      <tbody className="divide-y">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <tr key={i} className="h-14">
              {columns.map((c) => (
                <td key={c.id} className="px-3 py-2">
                  <Skeleton className={cn('h-3.5', c.id === 'user' ? 'w-40' : 'w-16')} />
                </td>
              ))}
            </tr>
          ))
        ) : rows.length === 0 ? (
          <tr>
            <td colSpan={columns.length}>
              <EmptyState text={emptyText} />
            </td>
          </tr>
        ) : (
          rows.map((r) => <UserRow key={r.key} row={r} columns={columns} tz={tz} selected={selectedRef === rowRef(r)} onOpen={onOpen} onHover={onHover} onLeave={onLeave} />)
        )}
      </tbody>
    </table>
  )
}

const PAGER_BTN =
  'inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40'

/** Previous/next over the server's keyset cursors (there is no random page access). */
export function CursorPager({ summary, page, hasNext, busy, onPrev, onNext }: { summary: string; page: number; hasNext: boolean; busy: boolean; onPrev: () => void; onNext: () => void }) {
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-2 border-t px-3 py-2.5 sm:flex-row sm:px-4">
      <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
        {summary}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" className={PAGER_BTN} disabled={page <= 1 || busy} onClick={onPrev}>
          <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
        </button>
        <span className="min-w-14 text-center text-xs tabular-nums text-muted-foreground">Page {page}</span>
        <button type="button" className={PAGER_BTN} disabled={!hasNext || busy} onClick={onNext}>
          Next <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </nav>
  )
}

/**
 * Phone and tablet layout of the same list (below the lg breakpoint): one tappable card per person with the facts that matter for
 * scanning — who, how they signed up, verified, when they joined, how far they got and when they were last seen — so
 * nothing needs a sideways scroll. Opens the same drawer.
 */
export function UsersCardList({
  rows,
  tz,
  loading,
  selectedRef,
  onOpen,
  emptyText,
}: {
  rows: AdminUserRow[]
  tz: string
  loading: boolean
  selectedRef: string | null
  onOpen: (ref: string) => void
  emptyText: string
}) {
  if (loading) {
    return (
      <ul className="divide-y" aria-busy>
        {Array.from({ length: 6 }).map((_, i) => (
          <li key={i} className="space-y-2 px-4 py-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-56" />
          </li>
        ))}
      </ul>
    )
  }
  if (rows.length === 0) return <EmptyState text={emptyText} />
  return (
    <ul className="divide-y" aria-label="Users and visitors">
      {rows.map((r) => {
        const ref = rowRef(r)
        const guest = r.actorType === 'guest'
        return (
          <li key={r.key}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-current={selectedRef === ref ? 'true' : undefined}
              onClick={() => onOpen(ref)}
              className={cn('block w-full px-4 py-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', selectedRef === ref && 'bg-primary/5')}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0 flex-1">
                  <UserCell row={r} />
                </span>
                <StagePill stage={r.stage} />
              </span>
              <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 pl-12 text-xs text-muted-foreground">
                {!guest && <ProviderBadge provider={r.authProvider} className="text-foreground" />}
                {!guest && r.verified !== null && (
                  <span className={r.verified ? 'text-emerald-600 dark:text-emerald-400' : undefined}>{r.verified ? 'Verified' : 'Not verified'}</span>
                )}
                {!guest && r.signedUpAt && (
                  <span suppressHydrationWarning>
                    Joined {formatDay(dayInTz(r.signedUpAt, tz))} {timeOfDay(r.signedUpAt, tz)}
                  </span>
                )}
                {!guest && r.referred && <span>Referred</span>}
                {r.accountStatus && r.accountStatus !== 'active' && <span className="font-medium text-red-600 dark:text-red-400">{capitalise(r.accountStatus)}</span>}
                <span className="inline-flex items-center gap-1.5" suppressHydrationWarning>
                  <EngagementDot engagement={r.engagement} />
                  {r.lastSeenAt ? `Seen ${fmtRelative(r.lastSeenAt)}` : 'No tracked visit'}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
