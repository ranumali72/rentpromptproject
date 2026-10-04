'use client'

import { useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import { interpretSearch } from '@/lib/wallet/filters'
import { fmtDateTime, fmtJoules, humanize } from '@/lib/wallet/format'
import { EmptyState, Panel } from '../admin/ui'
import { useUserLookup } from './api'
import { Amount, BusyRegion, ErrorNote, KpiTile, Shimmer, StatusPill } from './ui'

/**
 * Look one person up by e-mail: what a support ticket ("my Joules didn't show up") needs. Their balance, anything of
 * theirs still being recorded, and every movement naming them. Each lookup is written to the access log on the server.
 */
export function WalletPeopleView({ tz }: { tz: string }) {
  const [input, setInput] = useState('')
  const [email, setEmail] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const q = useUserLookup(email)

  const submit = () => {
    const s = interpretSearch(input)
    if (!s || 'error' in s || s.param !== 'counterpartyEmail') {
      setFormError(s && 'error' in s ? s.error : 'Enter the person\'s full e-mail address.')
      return
    }
    setFormError(null)
    setEmail(s.value)
  }

  const first = q.data?.pages[0]
  const entries = q.data?.pages.flatMap((p) => p.entries?.docs ?? []) ?? []
  // Never show the previous person: data from another key (placeholder) or a result for another e-mail is not ours.
  const stale = q.isPlaceholderData || (!!first?.user && first.user.email.trim().toLowerCase() !== email.trim().toLowerCase())
  const searching = q.isFetching && !q.isFetchingNextPage

  const user = first?.user
  const cashable = user ? Math.max(0, user.balance - user.nonWithdrawableBalance) : 0
  const txCount = first?.summary?.entries ?? 0

  return (
    <div className="!space-y-3 sm:!space-y-6">
      <Panel title="Find a user">
        <form onSubmit={(e) => { e.preventDefault(); submit() }} className="!space-y-2">
          <div className="flex flex-wrap items-start gap-2">
            <div className="relative min-w-0 flex-1 basis-64 sm:max-w-xl">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
              <input
                type="email"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="name@example.com"
                aria-label="User's e-mail address"
                aria-invalid={formError ? true : undefined}
                maxLength={254}
                autoComplete="off"
                className="h-9 w-full min-w-0 rounded-md border bg-background pl-9 pr-2 text-sm"
              />
            </div>
            <button type="submit" disabled={searching} className="inline-flex h-11 sm:h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 sm:px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
              {searching && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Look up
            </button>
          </div>
          {formError && <p role="alert" className="text-xs font-medium text-red-400">{formError}</p>}
          <p className="text-xs text-muted-foreground">Each lookup is recorded in the access log.</p>
        </form>
      </Panel>

      {q.isError && !first ? (
        <ErrorNote error={q.error} what="this user" onRetry={() => q.refetch()} />
      ) : email === '' ? (
        <EmptyState text="Enter an e-mail address to see a user's balance and history." className="h-[160px]" />
      ) : q.isPending || stale ? (
        <div className="!space-y-3" aria-busy="true" aria-label="Loading this user">
          <Shimmer className="h-16" />
          <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!grid-cols-2 sm:[&.grid]:!gap-4 lg:[&.grid]:!grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Shimmer key={i} className="h-28" />)}
          </div>
          <Shimmer className="h-48" />
        </div>
      ) : first && !first.found ? (
        <EmptyState text={`No account uses ${email}.`} className="h-[160px]" />
      ) : user ? (
        <>
          <div className="rounded-xl border bg-[hsl(var(--card))] p-3 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
              <div className="min-w-0">
                <h3 className="break-words !text-base font-semibold">{user.name || user.email}</h3>
                <p className="break-all text-sm text-muted-foreground">{user.email}</p>
              </div>
              <StatusPill tone="muted">{humanize(user.role)}</StatusPill>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Paid to the platform: {fmtJoules(first?.summary?.totalCredited ?? 0, 2)} · Received from the platform: {fmtJoules(first?.summary?.totalDebited ?? 0, 2)}
            </p>
          </div>

          <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!grid-cols-2 sm:[&.grid]:!gap-4 lg:[&.grid]:!grid-cols-4">
            <KpiTile label="Balance" value={user.balance} meaning="Everything they hold" />
            <KpiTile label="Can be cashed out" value={cashable} meaning="Backed by real money" />
            <KpiTile label="Bonus only" value={user.nonWithdrawableBalance} meaning="Can be spent, not withdrawn" />
            <KpiTile label="Transactions" value={txCount} unit="count" meaning="All time" />
          </div>

          {(first?.pending?.length ?? 0) > 0 && (
            <Panel title="Still being recorded" description="Their balance has already changed; the record is being written." bodyClassName="p-0">
              <ul className="divide-y">
                {first!.pending!.map((p) => (
                  <li key={p.key} className="px-3 py-2.5 text-sm sm:px-5">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span>{p.category ? humanize(p.category) : 'Payment'}</span>
                      <Amount value={p.deltaJoules} signed />
                    </span>
                    <span className="block text-xs text-muted-foreground">Since {fmtDateTime(p.at, tz)} · tried {p.tries} {p.tries === 1 ? 'time' : 'times'}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="History" description="Newest first · amounts are changes to their balance" bodyClassName="p-0">
            {entries.length === 0 ? (
              <EmptyState text="No transactions for this user yet." className="h-[140px]" />
            ) : (
              <>
                <ul className="divide-y">
                  {entries.map((e) => {
                    // The ledger records the platform wallet's side; from the user's side the sign is reversed.
                    const delta = e.direction === 'credit' ? -e.amount : e.amount
                    return (
                      <li key={e.id} className="min-w-0 px-3 py-3 text-sm sm:px-5">
                        <span className="flex items-start justify-between gap-x-3">
                          <span className="min-w-0 break-words font-medium">{e.categoryLabel}</span>
                          <Amount value={delta} signed />
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span>{fmtDateTime(e.postedAt, tz)}</span>
                          <StatusPill tone="muted">{e.direction === 'credit' ? 'They paid' : 'They received'}</StatusPill>
                          {e.note && <span className="min-w-0 break-words">{e.note}</span>}
                        </span>
                      </li>
                    )
                  })}
                </ul>
                <div className="border-t p-3 text-center">
                  {q.hasNextPage ? (
                    <button type="button" onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage} className="inline-flex h-9 items-center gap-2 rounded-md border bg-[hsl(var(--card))] px-3 sm:px-4 text-sm font-medium hover:bg-muted disabled:opacity-60">
                      {q.isFetchingNextPage && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Load more
                    </button>
                  ) : (
                    <span className="text-xs text-muted-foreground">That&apos;s everything.</span>
                  )}
                </div>
              </>
            )}
          </Panel>
        </>
      ) : null}
    </div>
  )
}
