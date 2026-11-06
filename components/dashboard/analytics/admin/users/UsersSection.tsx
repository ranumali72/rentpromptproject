'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { UserPlus, Users } from 'lucide-react'
import { useUrlParams, useAnalyticsFilter, useWindowParams, formatDay, dayInTz } from '@/app/hooks/use-analytics'
import { prefetchAdminUser, useAdminUsers } from '@/app/hooks/use-admin-users'
import { cn } from '@/lib/utils'
import { rangeSummary } from '../adminTable'
import { apiErrorMessage } from '../models/useAdminModels'
import { DataNotes, ErrorState } from '../tableParts'
import { fmtFull, Panel } from '../ui'
import { CursorPager, UsersCardList, UsersTable } from './UsersDataTable'
import { ActorToggle, UsersToolbar } from './UsersToolbar'
import {
  activeFilterCount,
  currentCursor,
  DEFAULT_VISIBLE,
  defaultUsersState,
  FIRST_PAGE,
  loadColumnPrefs,
  pageNumber,
  parseDrawerUrl,
  parseUsersUrlState,
  popCursor,
  pushCursor,
  saveColumnPrefs,
  toListParams,
  toUsersUrlState,
  visibleColumns,
  withValidSort,
  sortChoicesFor,
  type ActorView,
  type ColumnId,
  type CursorStack,
  type UsersState,
} from './usersTable'

const PAGE_SIZE = 25

/** DOM id of the section, so the Users & growth stat cards can scroll to it. */
export const USERS_SECTION_ID = 'admin-users'

/**
 * The users table (registered users and anonymous guests) with the activity drawer it opens. With a date range other
 * than "All time" it defaults to the people who signed up in that window — the same people the "New users" card
 * counts — so an admin can see who came in, how, and whether they verified.
 */
export function UsersSection({ windowLabel }: { windowLabel?: string }) {
  const { params, setParams } = useUrlParams()
  const { tz } = useAnalyticsFilter()
  const win = useWindowParams()
  const qc = useQueryClient()
  const windowed = win.range !== 'all'

  const state = useMemo(() => parseUsersUrlState(params, windowed), [params, windowed])
  const selectedRef = useMemo(() => parseDrawerUrl(params).user, [params])

  // Column choice is per browser; read after mount so server and client render the same first paint.
  const [columnIds, setColumnIds] = useState<ColumnId[]>([...DEFAULT_VISIBLE])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setColumnIds(loadColumnPrefs()), [])
  const columns = useMemo(() => visibleColumns(state.actor, columnIds), [state.actor, columnIds])
  const changeColumns = (ids: ColumnId[]) => {
    setColumnIds(ids)
    saveColumnPrefs(ids)
  }

  // Cursors are only valid for the query that produced them: any change of filters, sort or window starts over at page 1.
  const signature = JSON.stringify(toListParams(state, null, PAGE_SIZE, win))
  const [paging, setPaging] = useState<{ signature: string; stack: CursorStack }>({ signature, stack: FIRST_PAGE })
  if (paging.signature !== signature) setPaging({ signature, stack: FIRST_PAGE })
  const stack = paging.signature === signature ? paging.stack : FIRST_PAGE

  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useAdminUsers(state, currentCursor(stack), PAGE_SIZE)
  const rows = data?.rows ?? []
  const page = pageNumber(stack)
  const dimmed = isPlaceholderData && isFetching
  const filtered = activeFilterCount(state, windowed) > 0 || state.q.length > 0

  // A period change can make the current ordering meaningless (see sortOptionsFor): fall back to a supported one.
  const update = (changes: Partial<UsersState>) => setParams(toUsersUrlState(withValidSort({ ...state, ...changes }), windowed))
  const switchActor = (actor: ActorView) => setParams(toUsersUrlState(defaultUsersState(actor, windowed), windowed))
  const open = useCallback((ref: string) => setParams({ user: ref, utab: 'overview' }), [setParams])
  const prefetch = useCallback((ref: string) => void prefetchAdminUser(qc, ref, tz), [qc, tz])
  const go = (next: CursorStack) => setPaging({ signature, stack: next })

  const since = data?.trackingSince ? formatDay(dayInTz(data.trackingSince, tz)) : null
  const total = data?.total
  const summary = total ? `${rangeSummary(page, PAGE_SIZE, total.value, total.capped)}${total.estimated ? ' (estimated)' : ''}` : `Page ${page}`
  const signups = state.actor === 'users' && state.scope === 'signedUp'
  const period = windowLabel ?? 'the selected period'
  const emptyText = signups && !state.q && activeFilterCount(state, windowed) === 1
    ? `No one signed up in ${period.toLowerCase()}.`
    : filtered
      ? 'No one matches these filters.'
      : state.actor === 'guests'
        ? `No tracked guest activity yet${since ? ` — tracking started ${since}` : ''}.`
        : 'No users to show.'

  // The heading says what the list is: the signups of the window (with the same count as the "New users" card), or everyone.
  const countText = total ? `${fmtFull(total.value, 0)}${total.capped ? '+' : ''} ${total.value === 1 ? 'account' : 'accounts'}` : null
  const active = state.scope === 'active'
  const guests = state.actor === 'guests'
  const people = total ? `${fmtFull(total.value, 0)}${total.capped ? '+' : ''} ${guests ? (total.value === 1 ? 'visitor' : 'visitors') : total.value === 1 ? 'account' : 'accounts'}` : null
  const title = signups
    ? 'Signups in this period'
    : active
      ? guests
        ? 'Guests active in this period'
        : 'Users active in this period'
      : guests
        ? 'Guests'
        : 'All users'
  // The explanatory tail is dropped on phones, where the heading line is short; the facts (period, count) always show.
  const withHint = (facts: Array<string | null>, hint: string) => (
    <>
      {facts.filter(Boolean).join(' · ')}
      <span className="hidden sm:inline"> · {hint}</span>
    </>
  )
  const description = signups
    ? withHint([period, countText], 'how they signed up and whether they verified')
    : active
      ? withHint([period, people], 'any tracked activity in the period')
      : since
        ? `Every account and anonymous visitor · activity tracked since ${since}`
        : 'Every account and anonymous visitor'

  return (
    <div id={USERS_SECTION_ID} className="scroll-mt-24">
      <Panel
        title={title}
        description={description}
        icon={signups ? UserPlus : Users}
        iconClass="text-indigo-500"
        right={
          <>
            <DataNotes notes={data?.notes} />
            {/* On phones the toggle sits in its own row below, so the heading keeps the full width. */}
            <div className="hidden sm:block">
              <ActorToggle value={state.actor} onChange={switchActor} />
            </div>
          </>
        }
        bodyClassName="p-0"
      >
        <div className="px-3 pt-3 sm:hidden">
          <ActorToggle value={state.actor} onChange={switchActor} />
        </div>
        <UsersToolbar state={state} onChange={update} columns={columnIds} onColumns={changeColumns} windowed={windowed} />
        {error && !data ? (
          <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <>
            <div className={cn('transition-opacity lg:hidden', dimmed && 'opacity-60')} aria-busy={isFetching}>
              <UsersCardList rows={rows} tz={tz} loading={isPending} selectedRef={selectedRef} onOpen={open} emptyText={emptyText} />
            </div>
            <div data-scroll-x className={cn('hidden overflow-x-auto transition-opacity lg:block', dimmed && 'opacity-60')} aria-busy={isFetching}>
              <UsersTable
                rows={rows}
                columns={columns}
                sort={state.sort}
                onSort={(sort) => update({ sort })}
                selectedRef={selectedRef}
                tz={tz}
                loading={isPending}
                onOpen={open}
                onPrefetch={prefetch}
                emptyText={emptyText}
                allowedSorts={sortChoicesFor(state.actor, state.scope).map((o) => o.value)}
              />
            </div>
            {error && data && <p role="alert" className="border-t px-4 py-2 text-xs text-red-600 dark:text-red-400">Refresh failed: {apiErrorMessage(error)} Showing the last loaded data.</p>}
            {!isPending && (
              <CursorPager summary={summary} page={page} hasNext={!!data?.nextCursor} busy={isFetching} onPrev={() => go(popCursor(stack))} onNext={() => go(pushCursor(stack, data?.nextCursor ?? null))} />
            )}
          </>
        )}
      </Panel>
    </div>
  )
}
