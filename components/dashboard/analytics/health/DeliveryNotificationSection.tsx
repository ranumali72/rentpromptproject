'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, Loader2, Mail, MailOpen } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  isUserId,
  useHealthNotificationLog,
  type DeliveryRange,
  type NotificationLogRow,
  type NotificationLogUser,
} from '@/app/hooks/use-health-delivery'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { FilterTextInput } from './FilterControls'
import { timeAgo } from './timeAgo'
import { TimelineStep, categoryLabel } from './deliveryShared'
import { useDebouncedUrlText, useHealthUrlState } from './useHealthUrlState'
import { cn } from '@/lib/utils'

function displayUser(u?: NotificationLogUser): string {
  if (!u) return 'System'
  return u.userName || u.email || u.id
}

const READ_FILTER_OPTIONS: Array<{ value: 'all' | 'true' | 'false'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'false', label: 'Unread' },
  { value: 'true', label: 'Read' },
]

/**
 * Click-to-expand row for one notification — deliberately much thinner than
 * EmailRow's timeline/source/external-id treatment: this channel has no
 * external provider and no failure pipeline. A notification document
 * existing at all already means "delivered," and the only other state is
 * read/unread, so there's nothing else here to debug beyond who it went to,
 * who sent it, what it said, what category it belongs to, what it linked
 * to, and exactly when it was opened.
 */
function NotificationRow({ row }: { row: NotificationLogRow }) {
  const [open, setOpen] = useState(false)
  const Icon = row.read ? MailOpen : Mail

  return (
    <li className="overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 py-2 text-left text-xs rounded hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div className="flex items-center gap-2 min-w-0">
          {open ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
          )}
          <Icon className={cn('h-3.5 w-3.5 shrink-0', row.read ? 'text-status-success' : 'text-muted-foreground')} aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">{row.message}</p>
            <p className="text-[10px] text-muted-foreground truncate">{displayUser(row.recipient)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={cn('text-[10px] font-medium hidden sm:inline', row.read ? 'text-status-success' : 'text-muted-foreground')}
          >
            {row.read ? 'Read' : 'Unread'}
          </span>
          <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-1.5 py-0.5 hidden md:inline">
            {categoryLabel(row.category)}
          </span>
          <span className="text-[10px] text-muted-foreground w-14 text-right tabular-nums">{timeAgo(row.createdAt)}</span>
        </div>
      </button>

      {open && (
        <div className="rounded px-3 py-3 mb-1 space-y-3 bg-muted/10 text-xs">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1.5">Timeline</p>
            <ul className="space-y-1">
              <TimelineStep label="Created" at={row.createdAt} reached />
              <TimelineStep label="Opened" at={row.readAt} reached={Boolean(row.readAt)} />
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground mb-0.5">Recipient</p>
              <p className="text-foreground truncate">{displayUser(row.recipient)}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground mb-0.5">Sender</p>
              <p className="text-foreground truncate">{displayUser(row.sender)}</p>
            </div>
            <div className="min-w-0 md:hidden">
              <p className="text-[10px] text-muted-foreground mb-0.5">Category</p>
              <p className="text-foreground truncate">{categoryLabel(row.category)}</p>
            </div>
          </div>

          {row.link ? (
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground mb-1">Link</p>
              <a
                href={row.link}
                target="_blank"
                rel="noreferrer"
                className="inline-block font-mono text-[11px] text-primary hover:underline break-all"
              >
                {row.link}
              </a>
            </div>
          ) : (
            <p className="text-[10px] text-muted-foreground">This notification has no link.</p>
          )}
        </div>
      )}
    </li>
  )
}

/** Mirrors NotificationRow's collapsed layout so the loading state reads as "this exact list is loading," not a generic placeholder. */
function NotificationRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Skeleton className="h-3 w-3 rounded-sm shrink-0" />
        <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <Skeleton className="h-3 w-3/5 rounded" />
          <Skeleton className="h-2.5 w-1/3 rounded" />
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Skeleton className="h-2.5 w-10 rounded hidden sm:block" />
        <Skeleton className="h-4 w-16 rounded-full hidden md:block" />
        <Skeleton className="h-2.5 w-8 rounded" />
      </div>
    </li>
  )
}

/**
 * The "Recent notifications" list behind the in-app aggregate above it —
 * same filterable-log pattern as EmailDeliverySection, backed by
 * useHealthNotificationLog with both a read/unread filter and (mirroring
 * the email log) a category filter, plus the same byCategory chip strip
 * email shows above its own log — so a category that's gone unusually
 * quiet, or is throwing an outsized share of some other signal, is visible
 * at a glance before drilling into individual rows.
 */
export function NotificationLogSection({
  range,
  byCategory,
  categoryOptions,
}: {
  range: DeliveryRange
  byCategory: Array<{ category: string; count: number }>
  /** Every notification category ever recorded (backend categoryOptions). */
  categoryOptions?: string[]
}) {
  const url = useHealthUrlState()
  const readRaw = url.get('d_nr')
  const readFilter: 'all' | 'true' | 'false' = readRaw === 'true' || readRaw === 'false' ? readRaw : 'all'
  const category = url.get('d_nc') ?? 'all'
  const user = url.get('d_nu') ?? ''
  const [userText, setUserText] = useDebouncedUrlText('d_nu')
  const setReadFilter = (v: 'all' | 'true' | 'false') => url.set({ d_nr: v === 'all' ? null : v })
  const setCategory = (v: string) => url.set({ d_nc: v === 'all' ? null : v })
  const categories = Array.from(
    new Set([...(categoryOptions ?? byCategory.map((c) => c.category)), ...(category !== 'all' ? [category] : [])]),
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

  return (
    <div className="space-y-3">
      {byCategory.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {byCategory.map((c) => (
            <span key={c.category} className="text-[10px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
              {categoryLabel(c.category)} · {c.count}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mr-1 flex items-center gap-1.5">
          Recent notifications
          {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
        </p>
        <Select value={readFilter} onValueChange={(v) => setReadFilter(v as 'all' | 'true' | 'false')}>
          <SelectTrigger className="h-7 w-[120px] text-xs">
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
        <FilterTextInput
          label="Recipient user id"
          placeholder="Recipient user id…"
          value={userText}
          onChange={setUserText}
          className="w-full sm:w-60"
          mono
          invalidHint={userInvalid ? 'Paste a 24-character user id.' : undefined}
        />
        {categories.length > 0 && (
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-7 w-[170px] text-xs">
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
        )}
      </div>

      {showLogSkeleton ? (
        <ul className="divide-y">
          {[...Array(3)].map((_, i) => (
            <NotificationRowSkeleton key={i} />
          ))}
        </ul>
      ) : logQuery.isError ? (
        <p className="text-xs text-muted-foreground py-2">Could not load recent notifications.</p>
      ) : !logQuery.data || logQuery.data.notifications.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">No notifications match this filter in the selected range.</p>
      ) : (
        <>
          <ul className={cn('divide-y max-h-72 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
            {logQuery.data.notifications.map((row) => (
              <NotificationRow key={row.id} row={row} />
            ))}
          </ul>
          {logQuery.data.truncated && (
            <p className="text-[10px] text-muted-foreground">
              Showing the {logQuery.data.notifications.length} most recent of{' '}
              {logQuery.data.totalInRange.toLocaleString()} — older ones in this range are cut off, not missing.
            </p>
          )}
        </>
      )}
    </div>
  )
}

