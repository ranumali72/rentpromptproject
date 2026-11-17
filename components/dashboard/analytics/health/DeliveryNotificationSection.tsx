'use client'

import { Fragment, useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, Loader2, Mail, MailOpen, MessageSquare, Percent, Send, Timer } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  isUserId,
  useHealthNotificationLog,
  type DeliveryRange,
  type HealthDeliveryResponse,
  type NotificationLogRow,
  type NotificationLogUser,
} from '@/app/hooks/use-health-delivery'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import { FilterTextInput } from './FilterControls'
import { Timestamp } from './Timestamp'
import { formatPct } from './format'
import {
  CategoryBreakdown,
  CategoryBreakdownSkeleton,
  CategoryPill,
  Detail,
  EmptyBlock,
  ErrorBlock,
  SectionCard,
  StatusChip,
  SubHeading,
  TimelineList,
  categoryLabel,
  formatDuration,
  maskEmail,
  rangeText,
  safeRate,
  type TimelineStepData,
} from './deliveryShared'
import { useDebouncedUrlText, useHealthUrlState } from './useHealthUrlState'
import { cn } from '@/lib/utils'

/** Name when the API has one; an email address is masked in the table (full value in the expanded row). */
function displayUser(u: NotificationLogUser | undefined, full = false): string {
  if (!u) return 'System'
  if (u.userName) return u.userName
  if (u.email) return full ? u.email : maskEmail(u.email)
  return u.id
}

const READ_FILTER_OPTIONS: Array<{ value: 'all' | 'true' | 'false'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'false', label: 'Unread' },
  { value: 'true', label: 'Read' },
]

const COLS = 7

function NotificationRowView({ row, open, onToggle }: { row: NotificationLogRow; open: boolean; onToggle: () => void }) {
  const detailId = `notification-detail-${row.id}`
  const steps = useMemo<TimelineStepData[]>(() => {
    const created = Date.parse(row.createdAt)
    const opened = row.readAt ? Date.parse(row.readAt) : NaN
    return [
      { key: 'created', label: 'Created', at: row.createdAt, reached: true },
      {
        key: 'opened',
        label: 'Opened',
        at: row.readAt,
        reached: row.read,
        gapMs: !Number.isNaN(created) && !Number.isNaN(opened) ? opened - created : undefined,
      },
    ]
  }, [row])

  return (
    <Fragment>
      <tr onClick={onToggle} className={cn('cursor-pointer border-t align-top transition-colors hover:bg-muted/30', open && 'bg-muted/20')}>
        <td className="w-8 py-2 pl-2 pr-0">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            aria-label={`${open ? 'Collapse' : 'Expand'} notification details`}
            className="rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </td>
        <td className="whitespace-nowrap px-3 py-2 text-xs">
          <Timestamp value={row.createdAt} />
        </td>
        <td className="max-w-[12rem] px-3 py-2 text-xs text-foreground">
          <span className="block truncate">
            {displayUser(row.recipient)}
          </span>
        </td>
        <td className="max-w-[22rem] px-3 py-2 text-xs text-foreground">
          <span className="line-clamp-2 break-words" title={row.message}>
            {row.message}
          </span>
        </td>
        <td className="px-3 py-2">
          <CategoryPill category={row.category} />
        </td>
        <td className="px-3 py-2">
          <StatusChip label={row.read ? 'Read' : 'Unread'} icon={row.read ? MailOpen : Mail} tone={row.read ? 'success' : 'neutral'} />
        </td>
        <td className="whitespace-nowrap px-3 py-2 text-xs">
          <Timestamp value={row.readAt} fallback="Not opened" />
        </td>
      </tr>
      {open && (
        <tr id={detailId} className="border-t bg-muted/10">
          <td colSpan={COLS} className="px-4 py-4 sm:px-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <SubHeading>Notification timeline</SubHeading>
                <TimelineList steps={steps} />
                <p className="text-[11px] text-muted-foreground">Open time is the last update of the notification, used as the open time because marking it read is the only change the app is known to make to it, so it can be approximate.</p>
              </div>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Detail label="Recipient">{displayUser(row.recipient, true)}</Detail>
                <Detail label="Sender">{displayUser(row.sender, true)}</Detail>
                <Detail label="Message" className="sm:col-span-2">
                  {row.message}
                </Detail>
                <Detail label="Category">{categoryLabel(row.category)}</Detail>
                <Detail label="Link">
                  {row.link ? (
                    <a href={row.link} target="_blank" rel="noreferrer" className="break-all font-mono text-primary hover:underline">
                      {row.link}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">No link</span>
                  )}
                </Detail>
              </dl>
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  )
}

const HEADERS = ['', 'Created', 'Recipient', 'Message', 'Category', 'Status', 'Opened']

function TableShell({ children, busy }: { children: React.ReactNode; busy?: boolean }) {
  return (
    <div className={cn('overflow-x-auto rounded border transition-opacity', busy && 'opacity-50')}>
      <table className="w-full min-w-[820px] border-collapse text-left">
        <caption className="sr-only">Recent in-app notifications, newest first. Select a row to see its timeline.</caption>
        <thead className="bg-muted/40">
          <tr>
            {HEADERS.map((h, i) => (
              <th key={i} scope="col" className="px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {h || <span className="sr-only">Expand</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function SkeletonRows() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <tr key={i} className="border-t">
          <td className="py-3 pl-3">
            <Skeleton className="h-3 w-3 rounded-sm" />
          </td>
          <td className="px-3 py-3 space-y-1">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-2.5 w-14" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-3 w-24" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-3 w-64" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-5 w-20 rounded-full" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-5 w-16 rounded-full" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-3 w-28" />
          </td>
        </tr>
      ))}
    </>
  )
}

/** In-app notifications: KPIs, category breakdown and a filterable log table with expandable rows. */
export function NotificationDeliverySection({
  range,
  data,
  loading,
}: {
  range: DeliveryRange
  data?: HealthDeliveryResponse
  loading: boolean
}) {
  const url = useHealthUrlState()
  const readRaw = url.get('d_nr')
  const readFilter: 'all' | 'true' | 'false' = readRaw === 'true' || readRaw === 'false' ? readRaw : 'all'
  const category = url.get('d_nc') ?? 'all'
  const user = url.get('d_nu') ?? ''
  const [userText, setUserText] = useDebouncedUrlText('d_nu')
  const [messageText, setMessageText] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const setReadFilter = (v: 'all' | 'true' | 'false') => url.set({ d_nr: v === 'all' ? null : v })
  const setCategory = (v: string) => url.set({ d_nc: v === 'all' ? null : v })
  const categories = Array.from(
    new Set([...(data?.categoryOptions ?? data?.byCategory.map((c) => c.category) ?? []), ...(category !== 'all' ? [category] : [])]),
  )
  const userInvalid = user.trim().length > 0 && !isUserId(user)
  const logQuery = useHealthNotificationLog(range, {
    read: readFilter === 'all' ? undefined : readFilter === 'true',
    category: category === 'all' ? undefined : category,
    user,
  })
  const isFilterChanging = useFilterChangeSkeleton(`${range}|${readFilter}|${category}|${user}`, logQuery.isFetching)
  const showLogSkeleton = logQuery.isPending || isFilterChanging
  const isUpdating = logQuery.isFetching && !logQuery.isPending && !isFilterChanging

  const needle = messageText.trim().toLowerCase()
  const rows = useMemo(() => {
    const all = logQuery.data?.notifications ?? []
    return needle ? all.filter((r) => (r.message ?? '').toLowerCase().includes(needle)) : all
  }, [logQuery.data, needle])
  const anyFilter = readFilter !== 'all' || category !== 'all' || user.trim().length > 0

  const showSummarySkeleton = loading || !data

  return (
    <SectionCard
      title="In-app notifications"
      icon={MessageSquare}
      aside={data ? <span className="tabular-nums">{data.totalSent.toLocaleString()} created in {rangeText(range)}</span> : undefined}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {showSummarySkeleton || !data ? (
          [...Array(4)].map((_, i) => <KpiTileSkeleton key={i} />)
        ) : (
          <>
            <KpiTile
              label="Sent"
              value={data.totalSent.toLocaleString()}
              icon={Send}
              color="bg-muted text-muted-foreground"
              info="Every in-app notification created in the selected range. This channel has no send step that can fail: a notification either exists or it does not."
            />
            <KpiTile
              label="Opened"
              icon={MailOpen}
              color="bg-status-success/10 text-status-success"
              info="Marked read by the recipient."
              content={
                <>
                  <h2 className="text-2xl font-bold tabular-nums text-foreground">{data.opened.toLocaleString()}</h2>
                  <p className="mt-1 text-[11px] text-muted-foreground">{data.unopened.toLocaleString()} still unread</p>
                </>
              }
            />
            <KpiTile
              label="Open rate"
              value={formatPct(safeRate(data.opened, data.totalSent))}
              icon={Percent}
              color="bg-muted text-muted-foreground"
              info="Opened divided by sent. Recent notifications may simply not have been seen yet."
            />
            <KpiTile
              label="Median time to open"
              icon={Timer}
              color="bg-muted text-muted-foreground"
              info="The middle value, not the average: half of opened notifications were read faster than this. Computed over the newest 2,000 opened notifications in the range."
              content={
                <>
                  <h2 className="text-2xl font-bold tabular-nums text-foreground">{formatDuration(data.medianTimeToOpenMs)}</h2>
                  {data.medianTimeToOpenSample !== undefined && (
                    <p className="mt-1 text-[11px] text-muted-foreground">from {data.medianTimeToOpenSample.toLocaleString()} opened</p>
                  )}
                </>
              }
            />
          </>
        )}
      </div>

      {data && data.totalSent === 0 ? (
        <EmptyBlock icon={MessageSquare} title={`No in-app notifications were created in ${rangeText(range)}`} hint="Try a longer range." />
      ) : (
        <>
          <div className="space-y-2">
            <SubHeading>By category</SubHeading>
            {showSummarySkeleton || !data ? <CategoryBreakdownSkeleton /> : <CategoryBreakdown items={data.byCategory} emptyText="No categorised notifications in this range." />}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <SubHeading>Notification log</SubHeading>
              {isUpdating && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" aria-label="Updating" />}
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <Select value={readFilter} onValueChange={(v) => setReadFilter(v as 'all' | 'true' | 'false')}>
                <SelectTrigger className="h-8 w-[120px] text-xs" aria-label="Filter by read state">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  {READ_FILTER_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-8 w-[180px] text-xs" aria-label="Filter by category">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {categoryLabel(c)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FilterTextInput
                label="Recipient user id"
                placeholder="Recipient user id…"
                value={userText}
                onChange={setUserText}
                className="w-full sm:w-60"
                mono
                invalidHint={userInvalid ? 'Paste a 24-character user id.' : undefined}
              />
              <FilterTextInput label="Message contains" placeholder="Filter loaded messages…" value={messageText} onChange={setMessageText} className="w-full sm:w-56" />
            </div>

            {logQuery.isError && !showLogSkeleton ? (
              <ErrorBlock message="Could not load the notification log." onRetry={() => logQuery.refetch()} />
            ) : showLogSkeleton ? (
              <TableShell>
                <SkeletonRows />
              </TableShell>
            ) : rows.length === 0 ? (
              <EmptyBlock
                icon={MessageSquare}
                title={needle || anyFilter ? 'No notifications match these filters' : `No notifications were logged in ${rangeText(range)}`}
                hint={needle || anyFilter ? 'Clear a filter or widen the time range.' : undefined}
              />
            ) : (
              <>
                <TableShell busy={isUpdating}>
                  {rows.map((row) => (
                    <NotificationRowView key={row.id} row={row} open={openId === row.id} onToggle={() => setOpenId((cur) => (cur === row.id ? null : row.id))} />
                  ))}
                </TableShell>
                <p className="text-xs text-muted-foreground">
                  {logQuery.data?.truncated ? (
                    <>
                      Showing the {logQuery.data.notifications.length} most recent of {logQuery.data.totalInRange.toLocaleString()} matching notifications. The list is capped at 100, so older ones in this range are not shown (they are not missing).
                    </>
                  ) : (
                    <>Showing all {logQuery.data?.notifications.length ?? 0} matching notifications.</>
                  )}
                  {needle && ` Message filter applies to the loaded rows only (${rows.length} shown).`}
                </p>
              </>
            )}
          </div>
        </>
      )}
    </SectionCard>
  )
}
