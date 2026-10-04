'use client'

import { useState } from 'react'
import { Fingerprint, KeyRound, Loader2, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react'
import type { RangeState } from '@/lib/wallet/filters'
import { fmtDateTime, fmtJoules, humanize } from '@/lib/wallet/format'
import { EmptyState, Panel } from '../admin/ui'
import { useMintRequests, useTwoFactorAttempts, useTwoFactorOverview } from './api'
import type { MintRequest } from './types'
import { Amount, ErrorNote, Segmented, Shimmer, StatusPill, type Tone } from './ui'

const MINT_STATUSES = [
  { id: '', label: 'All' },
  { id: 'pending', label: 'Awaiting confirmation' },
  { id: 'confirmed', label: 'Awaiting approval' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
] as const

const OUTCOMES = [
  { id: '', label: 'All' },
  { id: 'failed', label: 'Failed' },
  { id: 'success', label: 'Succeeded' },
] as const

const statusTone = (s: MintRequest['status'], expired: boolean): Tone => (expired ? 'muted' : s === 'approved' ? 'ok' : s === 'rejected' ? 'bad' : s === 'confirmed' ? 'warn' : 'info')
const statusText = (s: MintRequest['status'], expired: boolean) =>
  expired ? 'Expired' : s === 'pending' ? 'Awaiting confirmation' : s === 'confirmed' ? 'Awaiting approval' : humanize(s)

const person = (p: { email?: string | null; name?: string | null } | null) => p?.name || p?.email || '—'

/** Attempt contexts carry a suffix explaining why a verification was refused; show it as words. */
function attemptLabel(context: string, success: boolean) {
  if (context.endsWith(':locked')) return { text: 'Refused — account locked out', tone: 'bad' as Tone }
  if (context.endsWith(':replay')) return { text: 'Refused — code already used', tone: 'warn' as Tone }
  return { text: success ? 'Verified' : 'Wrong or missing code', tone: (success ? 'ok' : 'bad') as Tone }
}

export function WalletGovernanceView({ range, tz }: { range: RangeState; tz: string }) {
  const [status, setStatus] = useState<string>('')
  const [outcome, setOutcome] = useState<string>('')
  const mint = useMintRequests(range, tz, status)
  const tf = useTwoFactorOverview()
  const attempts = useTwoFactorAttempts(range, tz, outcome)
  const attemptRows = attempts.data?.pages.flatMap((p) => p.docs) ?? []
  const failedCount = attempts.data?.pages[0]?.failedCount ?? 0

  return (
    <div className="space-y-6">
      {/* A mint can only be approved by a DIFFERENT admin with 2FA — if that is impossible, say so first. */}
      {tf.data && !tf.data.canApproveMints && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div className="min-w-0">
            <p className="font-semibold">No mint can be approved right now</p>
            <p className="mt-0.5 break-words">Approving a mint needs two different admins who have both enabled two-factor authentication. Only {tf.data.enabledCount} of {tf.data.totalAdmins} admins have.</p>
          </div>
        </div>
      )}

      <Panel
        title="Mint requests"
        description="New Joules can only enter existence through a request one admin makes and a different admin approves with a code"
        icon={Sparkles}
        iconClass="text-amber-500"
        right={<Segmented size="sm" label="Mint request status" value={status} options={MINT_STATUSES} onChange={setStatus} />}
        bodyClassName="p-0"
      >
        {mint.isError && !mint.data ? (
          <ErrorNote className="m-4" error={mint.error} what="mint requests" onRetry={() => mint.refetch()} />
        ) : !mint.data ? (
          <div className="space-y-2 p-4">{Array.from({ length: 3 }).map((_, i) => <Shimmer key={i} className="h-20" />)}</div>
        ) : mint.data.docs.length === 0 ? (
          <EmptyState text="No mint requests in this period" className="h-[160px]" />
        ) : (
          <>
            <ul className="divide-y">
              {mint.data.docs.map((r) => (
                <li key={r.id} className="space-y-2 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <Amount value={r.amount} className="text-base" />
                      <StatusPill tone={statusTone(r.status, r.isExpired)}>{statusText(r.status, r.isExpired)}</StatusPill>
                    </span>
                    <span className="text-xs text-muted-foreground">{fmtDateTime(r.createdAt, tz)}</span>
                  </div>
                  <p className="break-words text-sm">{r.reason}</p>
                  <p className="break-words text-xs text-muted-foreground">
                    Requested by {person(r.requestedBy)}
                    {r.requesterConfirmedAt && ` · confirmed ${fmtDateTime(r.requesterConfirmedAt, tz)}`}
                    {r.approvedBy && ` · approved by ${person(r.approvedBy)} ${fmtDateTime(r.approvedAt, tz)}`}
                    {r.rejectedBy && ` · rejected by ${person(r.rejectedBy)}${r.rejectionReason ? ` — ${r.rejectionReason}` : ''}`}
                  </p>
                  {r.supplyBefore !== null && r.supplyAfter !== null && (
                    <p className="text-xs text-muted-foreground">Supply {fmtJoules(r.supplyBefore, 0)} → {fmtJoules(r.supplyAfter, 0)}</p>
                  )}
                </li>
              ))}
            </ul>
            {mint.data.totalDocs > mint.data.docs.length && <p className="border-t px-4 py-2 text-xs text-muted-foreground">Showing the {mint.data.docs.length} most recent of {fmtJoules(mint.data.totalDocs, 0)}. Narrow the date range to see older ones.</p>}
          </>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Two-factor readiness" description="Every admin, and whether they can approve a mint" icon={KeyRound} iconClass="text-indigo-500" bodyClassName="p-0">
          {tf.isError && !tf.data ? (
            <ErrorNote className="m-4" error={tf.error} what="two-factor status" onRetry={() => tf.refetch()} />
          ) : !tf.data ? (
            <Shimmer className="m-4 h-40" />
          ) : (
            <ul className="divide-y">
              {tf.data.docs.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium" title={a.email}>{a.name || a.email}</span>
                    <span className="block text-xs text-muted-foreground">
                      {a.approvalsCount} approval{a.approvalsCount === 1 ? '' : 's'}
                      {a.lastUsedAt && ` · last used ${fmtDateTime(a.lastUsedAt, tz)}`}
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    {a.lockedOut && <StatusPill tone="bad">Locked out</StatusPill>}
                    <StatusPill tone={a.enabled ? 'ok' : 'warn'}>{a.enabled ? '2FA on' : '2FA off'}</StatusPill>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Verification attempts"
          description={failedCount > 0 ? `${fmtJoules(failedCount, 0)} failed in this period` : 'Every code entered for a financial action'}
          icon={Fingerprint}
          iconClass={failedCount > 0 ? 'text-red-500' : 'text-emerald-500'}
          right={<Segmented size="sm" label="Attempt outcome" value={outcome} options={OUTCOMES} onChange={setOutcome} />}
          bodyClassName="p-0"
        >
          {attempts.isError && attemptRows.length === 0 ? (
            <ErrorNote className="m-4" error={attempts.error} what="attempts" onRetry={() => attempts.refetch()} />
          ) : attempts.isPending ? (
            <Shimmer className="m-4 h-40" />
          ) : attemptRows.length === 0 ? (
            <EmptyState text="No attempts in this period" className="h-[140px]" />
          ) : (
            <>
              <ul className="divide-y">
                {attemptRows.map((a) => {
                  const label = attemptLabel(a.context, a.success)
                  return (
                    <li key={a.id} className="space-y-1 px-4 py-2.5 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusPill tone={label.tone} icon={a.success ? ShieldCheck : ShieldAlert}>{label.text}</StatusPill>
                        <span className="text-xs text-muted-foreground">{fmtDateTime(a.createdAt, tz)}</span>
                      </div>
                      <p className="break-words text-xs text-muted-foreground">
                        {person(a.user)} · {humanize(a.context.split(':')[0])}
                        {a.ip && ` · ${a.ip}`}
                      </p>
                    </li>
                  )
                })}
              </ul>
              {attempts.hasNextPage && (
                <div className="border-t p-3 text-center">
                  <button type="button" onClick={() => attempts.fetchNextPage()} disabled={attempts.isFetchingNextPage} className="inline-flex h-9 items-center gap-2 rounded-md border bg-card px-4 text-sm font-medium hover:bg-muted disabled:opacity-60">
                    {attempts.isFetchingNextPage && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Load more
                  </button>
                </div>
              )}
            </>
          )}
        </Panel>
      </div>
    </div>
  )
}
