'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { dateTimeInTz, dayInTz, formatDay, useAnalyticsFilter, windowText } from '@/app/hooks/use-analytics'
import { useAdminUserActivity } from '@/app/hooks/use-admin-users'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiErrorMessage } from '../../models/useAdminModels'
import { ErrorState } from '../../tableParts'
import { EmptyState, fmtFull } from '../../ui'
import type { AdminUserDetail } from '../activityTypes'
import { AUTO_LOAD_LIMIT, DEFAULT_ACTIVITY_FILTERS, groupEvents, type ActivityFilters } from '../usersTable'
import { ActivityEvent } from './ActivityEvent'
import { ActivityFilterBar } from './ActivityFilterBar'

const FLASH_MS = 3000

/** Calls `onVisible` whenever the returned element scrolls near the viewport (re-armed each time `enabled` turns true). */
function useSentinel(onVisible: () => void, enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const latest = useRef(onVisible)
  useEffect(() => {
    latest.current = onVisible
  })
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && latest.current(), { rootMargin: '240px' })
    io.observe(el)
    return () => io.disconnect()
  }, [enabled])
  return ref
}

export function ActivityTab({ userRef, detail, focusEventId, onFocusDone }: { userRef: string; detail: AdminUserDetail; focusEventId: string | null; onFocusDone: () => void }) {
  const filter = useAnalyticsFilter()
  const tz = detail.last30.tz
  const [filters, setFilters] = useState<ActivityFilters>(DEFAULT_ACTIVITY_FILTERS)
  const q = useAdminUserActivity(userRef, filters)
  const { fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } = q

  const events = useMemo(() => q.data?.pages.flatMap((p) => p.events) ?? [], [q.data])
  const groups = useMemo(() => groupEvents(events, (iso) => dayInTz(iso, tz)), [events, tz])
  // Stops after AUTO_LOAD_LIMIT rows (manual button from there) or a failed page, so a broken request cannot loop.
  const autoLoad = events.length < AUTO_LOAD_LIMIT && !isFetchNextPageError
  const sentinel = useSentinel(() => void fetchNextPage(), !!hasNextPage && !isFetchingNextPage && autoLoad)
  const filtered = filters.categories.length > 0 || filters.failsOnly || !filters.keyOnly || !filters.includeGuest

  // "View event" from the Overview: page in older events until the target is on screen, scroll to it and keep it
  // highlighted (focusEventId stays set) for FLASH_MS, then let the drawer clear it.
  const reached = useRef<string | null>(null)
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (!focusEventId || q.isPending || reached.current === focusEventId) return
    const el = document.getElementById(`evt-${focusEventId}`)
    if (el) {
      reached.current = focusEventId
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
      flashTimer.current = setTimeout(onFocusDone, FLASH_MS)
    } else if (hasNextPage && !isFetchingNextPage && autoLoad) void fetchNextPage()
    else if (!isFetchingNextPage) onFocusDone()
  }, [focusEventId, q.isPending, events, hasNextPage, isFetchingNextPage, autoLoad, fetchNextPage, onFocusDone])
  const finish = useRef(onFocusDone)
  useEffect(() => {
    finish.current = onFocusDone
  })
  useEffect(
    () => () => {
      if (flashTimer.current) {
        clearTimeout(flashTimer.current)
        finish.current()
      }
    },
    [],
  )

  return (
    <div className="space-y-4">
      <ActivityFilterBar filters={filters} onChange={setFilters} showGuestToggle={detail.identity.linkedGuests.length > 0} />
      <p className="text-[11px] text-muted-foreground" suppressHydrationWarning>
        Showing {windowText(filter)}. Newest first.
      </p>

      {q.isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading activity">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : q.error && events.length === 0 ? (
        <ErrorState message={apiErrorMessage(q.error)} onRetry={() => q.refetch()} />
      ) : events.length === 0 ? (
        <EmptyState
          text={
            filtered
              ? 'No events match these filters.'
              : filter.range === 'all'
                ? `No tracked activity yet${detail.trackingSince ? ` — tracking started ${formatDay(dayInTz(detail.trackingSince, tz))}` : ''}`
                : 'No tracked activity in this period.'
          }
        />
      ) : (
        <div className="space-y-5">
          {groups.map((day) => (
            <section key={day.day} aria-label={formatDay(day.day)}>
              <h4 className="sticky top-0 z-10 -mx-1 mb-1 flex items-baseline justify-between bg-card/95 px-1 py-1.5 text-xs font-semibold backdrop-blur">
                <span>{formatDay(day.day)}</span>
                <span className="font-normal tabular-nums text-muted-foreground">{fmtFull(day.count, 0)} {day.count === 1 ? 'event' : 'events'}</span>
              </h4>
              <div className="space-y-2">
                {day.sessions.map((s, i) => (
                  <div key={`${s.sessionId ?? 'none'}-${s.events[0].id}-${i}`}>
                    <p className="px-2 pb-0.5 pt-1 text-[10px] uppercase tracking-wide text-muted-foreground" suppressHydrationWarning>
                      {s.sessionId ? `Session ${s.sessionId}` : 'Outside a session'} · {dateTimeInTz(s.events[s.events.length - 1].ts, tz).slice(11, 16)}
                      {s.events.length > 1 ? `–${dateTimeInTz(s.events[0].ts, tz).slice(11, 16)}` : ''}
                    </p>
                    <ul>
                      {s.events.map((e) => (
                        <ActivityEvent key={e.id} event={e} tz={tz} highlighted={focusEventId === e.id} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <div ref={sentinel} className="flex min-h-10 items-center justify-center text-xs text-muted-foreground">
            {isFetchingNextPage ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden /> Loading more…
              </span>
            ) : hasNextPage ? (
              !autoLoad && (
                <Button type="button" variant="outline" size="sm" onClick={() => void fetchNextPage()}>
                  Load more
                </Button>
              )
            ) : (
              <span>That is everything in this window ({fmtFull(events.length, 0)} {events.length === 1 ? 'event' : 'events'}).</span>
            )}
          </div>
          {q.error && <p role="alert" className="text-xs text-red-600 dark:text-red-400">Could not load more: {apiErrorMessage(q.error)}</p>}
        </div>
      )}
    </div>
  )
}
