'use client'

import { useState } from 'react'
import { Loader2, Search, UserRound } from 'lucide-react'
import { interpretSearch } from '@/lib/wallet/filters'
import { fmtDateTime, fmtJoules, humanize } from '@/lib/wallet/format'
import { EmptyState, Panel } from '../admin/ui'
import { useUserLookup } from './api'
import { Amount, ErrorNote, Field, Shimmer, StatusPill } from './ui'

/**
 * Look one person up by e-mail — what a support ticket ("my Joules didn't show up") needs: their balance, anything of
 * theirs still in flight, and every movement naming them. Each lookup is written to the access log on the server.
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

  return (
    <div className="space-y-4">
      <Panel title="Find a person" description="Look up by their full e-mail address" icon={UserRound} iconClass="text-indigo-500">
        <form onSubmit={(e) => { e.preventDefault(); submit() }} className="flex flex-wrap items-start gap-2">
          <div className="relative min-w-0 flex-1 basis-64">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
            <input
              type="email"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="name@example.com"
              aria-label="Person's e-mail address"
              maxLength={254}
              autoComplete="off"
              className="h-9 w-full min-w-0 rounded-md border bg-background pl-9 pr-2 text-sm"
            />
          </div>
          <button type="submit" disabled={q.isFetching} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {q.isFetching && !q.isFetchingNextPage ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Searching" /> : 'Look up'}
          </button>
          {formError && <p role="alert" className="basis-full text-xs font-medium text-red-400">{formError}</p>}
        </form>
      </Panel>

      {q.isError && !first ? (
        <ErrorNote error={q.error} what="that person" onRetry={() => q.refetch()} />
      ) : email === '' ? (
        <EmptyState text="Search for someone to see their wallet history" className="h-[160px]" />
      ) : q.isPending ? (
        <Shimmer className="h-48" />
      ) : first && !first.found ? (
        <EmptyState text={`No account found for ${email}`} className="h-[160px]" />
      ) : first?.user ? (
        <>
          <Panel title={first.user.name || first.user.email} description={first.user.email} icon={UserRound} iconClass="text-emerald-500">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              <Field label="Balance"><Amount value={first.user.balance} /></Field>
              <Field label="Not withdrawable"><Amount value={first.user.nonWithdrawableBalance} /></Field>
              <Field label="Total in"><Amount value={first.summary?.totalCredited ?? 0} /></Field>
              <Field label="Total out"><Amount value={first.summary?.totalDebited ?? 0} /></Field>
              <Field label="Account type">{humanize(first.user.role)}</Field>
              <Field label="Ledger entries">{fmtJoules(first.summary?.entries ?? 0, 0)}</Field>
              {first.mintInvolvement && <Field label="Mints requested / approved">{first.mintInvolvement.requested} / {first.mintInvolvement.approved}</Field>}
            </dl>
            <p className="mt-3 text-[11px] text-muted-foreground">&ldquo;In&rdquo; and &ldquo;out&rdquo; are from the wallet&apos;s side: in = the platform received it, out = the platform paid it out.</p>
          </Panel>

          {(first.pending?.length ?? 0) > 0 && (
            <Panel title="Waiting to reach the ledger" description="Their balance has already changed; the record is being written" icon={Loader2} iconClass="text-amber-500" bodyClassName="p-0">
              <ul className="divide-y">
                {first.pending!.map((p) => (
                  <li key={p.key} className="px-4 py-2.5 text-sm">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span>{p.category ? humanize(p.category) : 'Movement'}</span>
                      <Amount value={p.deltaJoules} signed />
                    </span>
                    <span className="block text-xs text-muted-foreground">Since {fmtDateTime(p.at, tz)} · {p.tries} retr{p.tries === 1 ? 'y' : 'ies'}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="History" description="Newest first" bodyClassName="p-0">
            {entries.length === 0 ? (
              <EmptyState text="No ledger entries for this person" className="h-[140px]" />
            ) : (
              <>
                <ul className="divide-y">
                  {entries.map((e) => (
                    <li key={e.id} className="min-w-0 px-4 py-2.5 text-sm">
                      <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                        <span className="min-w-0 break-words font-medium">{e.categoryLabel}</span>
                        <Amount value={e.direction === 'credit' ? -e.amount : e.amount} signed />
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>{fmtDateTime(e.postedAt, tz)}</span>
                        <StatusPill tone="muted">{e.direction === 'credit' ? 'They paid' : 'They received'}</StatusPill>
                        {e.note && <span className="min-w-0 break-words">{e.note}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t p-3 text-center">
                  {q.hasNextPage ? (
                    <button type="button" onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage} className="inline-flex h-9 items-center gap-2 rounded-md border bg-card px-4 text-sm font-medium hover:bg-muted disabled:opacity-60">
                      {q.isFetchingNextPage && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Load more
                    </button>
                  ) : (
                    <span className="text-xs text-muted-foreground">End of history</span>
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
