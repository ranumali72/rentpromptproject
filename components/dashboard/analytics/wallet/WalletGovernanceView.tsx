'use client'

import { useState } from 'react'
import { Check, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react'
import type { RangeState } from '@/lib/wallet/filters'
import { fmtDateTime, fmtJoules } from '@/lib/wallet/format'
import { EmptyState } from '../admin/ui'
import { useMintRequests, useTwoFactorAttempts, useTwoFactorOverview, useWalletOverview } from './api'
import type { MintRequest } from './types'
import { MintRowActions, RequestMintForm } from './MintActions'
import { useApprovalsWaiting } from './approvalsWaiting'
import { TwoFactorPanel } from './TwoFactorPanel'
import { Amount, BusyRegion, ErrorNote, InfoPanel, InfoSteps, InfoTip, Segmented, Shimmer, StatusPill, type Tone } from './ui'

const MINT_STATUSES = [
  { id: '', label: 'All' },
  { id: 'pending', label: 'Waiting for e-mail code' },
  { id: 'confirmed', label: 'Waiting for approval' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
] as const

const OUTCOMES = [
  { id: '', label: 'All' },
  { id: 'failed', label: 'Failed' },
  { id: 'success', label: 'Succeeded' },
] as const

const STEPS = ['Request', 'Confirm with e-mail code', 'Second admin approves'] as const

const statusTone = (s: MintRequest['status'], expired: boolean): Tone => (expired ? 'muted' : s === 'approved' ? 'ok' : s === 'rejected' ? 'bad' : s === 'confirmed' ? 'warn' : 'info')
const statusText = (s: MintRequest['status'], expired: boolean) =>
  expired ? 'Expired' : s === 'pending' ? 'Waiting for e-mail code' : s === 'confirmed' ? 'Waiting for approval' : s === 'approved' ? 'Approved' : 'Rejected'

/** Which of the 3 steps is current: 1-based; 4 means all done. Rejected requests have no current step. */
const currentStep = (s: MintRequest['status']) => (s === 'pending' ? 2 : s === 'confirmed' ? 3 : s === 'approved' ? 4 : 0)

const person = (p: { email?: string | null; name?: string | null } | null) => p?.name || p?.email || '—'

/** Attempt contexts carry a suffix explaining why a verification was refused; show it as words. */
function attemptLabel(context: string, success: boolean) {
  if (context.endsWith(':locked')) return { text: 'Refused: too many tries', tone: 'bad' as Tone }
  if (context.endsWith(':replay')) return { text: 'Refused: code already used', tone: 'warn' as Tone }
  return { text: success ? 'Correct code' : 'Wrong or missing code', tone: (success ? 'ok' : 'bad') as Tone }
}

function contextWords(context: string) {
  const c = context.split(':')[0].replace(/[_-]+/g, ' ').trim()
  return c ? c.charAt(0).toUpperCase() + c.slice(1) : 'Code check'
}

function StepsExplainer() {
  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:gap-3">
      {STEPS.map((s, i) => (
        <li key={s} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-sm">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold" aria-hidden>{i + 1}</span>
          <span className="min-w-0 break-words"><span className="sr-only">Step {i + 1}: </span>{s}</span>
        </li>
      ))}
    </ol>
  )
}

function MiniStepper({ status }: { status: MintRequest['status'] }) {
  const cur = currentStep(status)
  if (status === 'rejected') return null
  return (
    <ol className="flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Progress">
      {STEPS.map((s, i) => {
        const n = i + 1
        const done = cur > n || (n === 1 && cur >= 2)
        const active = cur === n
        return (
          <li key={s} aria-current={active ? 'step' : undefined} className={`flex items-center gap-1.5 ${active ? 'font-semibold text-foreground' : done ? 'text-emerald-400' : 'text-muted-foreground'}`}>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${active ? 'border-sky-400 text-sky-400' : done ? 'border-emerald-400' : ''}`} aria-hidden>
              {done ? <Check className="h-3 w-3" /> : n}
            </span>
            {s}
            <span className="sr-only">{done ? ' (done)' : active ? ' (current step)' : ' (not yet)'}</span>
          </li>
        )
      })}
    </ol>
  )
}

function MintCard({ r, tz }: { r: MintRequest; tz: string }) {
  return (
    <li className="min-w-0 !space-y-2 rounded-lg border bg-background/40 p-2.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex flex-wrap items-center gap-2">
          <Amount value={r.amount} className="text-base" />
          <StatusPill tone={statusTone(r.status, r.isExpired)}>{statusText(r.status, r.isExpired)}</StatusPill>
        </span>
        <span className="text-xs text-muted-foreground">{fmtDateTime(r.createdAt, tz)}</span>
      </div>
      <p className="break-words text-sm">{r.reason}</p>
      <MiniStepper status={r.status} />
      <p className="break-words text-xs text-muted-foreground">
        Requested by {person(r.requestedBy)}
        {r.requesterConfirmedAt && ` · confirmed ${fmtDateTime(r.requesterConfirmedAt, tz)}`}
        {r.approvedBy && ` · approved by ${person(r.approvedBy)} ${fmtDateTime(r.approvedAt, tz)}`}
        {r.rejectedBy && ` · rejected by ${person(r.rejectedBy)}${r.rejectionReason ? `: ${r.rejectionReason}` : ''}`}
      </p>
      {r.supplyBefore !== null && r.supplyAfter !== null && (
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer select-none hover:text-foreground">Details</summary>
          <p className="mt-1">All Joules in existence: {fmtJoules(r.supplyBefore, 0)} → {fmtJoules(r.supplyAfter, 0)}</p>
        </details>
      )}
      <MintRowActions r={r} />
    </li>
  )
}

/** The three numbers that matter before touching a request, in one row instead of three boxes. */
function StatStrip({ loading, failed, error, onRetry, waiting, created, cap, capPct }: {
  loading: boolean
  failed: boolean
  error: unknown
  onRetry: () => void
  waiting: number
  created: number
  cap: { enabled: boolean; cap: number; issuedToDate: number } | undefined
  capPct: number
}) {
  if (failed) return <ErrorNote error={error} what="the summary" onRetry={onRetry} />
  const bar = capPct >= 90 ? 'bg-red-400' : capPct >= 75 ? 'bg-amber-400' : 'bg-emerald-400'
  return (
    <section aria-label="Right now" className="grid divide-y overflow-hidden rounded-xl border bg-[hsl(var(--card))] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <div className="min-w-0 p-3 sm:p-4">
        <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          Waiting for approval
          <InfoTip label="Waiting for approval">Requests to create new Joules that are still open: waiting for the requester’s e-mail code, or for a second admin to approve.</InfoTip>
        </p>
        {loading ? <Shimmer className="mt-1 h-8 w-20" /> : <p className={`mt-1 text-2xl font-semibold tabular-nums ${waiting > 0 ? 'text-amber-400' : ''}`}>{fmtJoules(waiting, 0)}</p>}
        <p className="mt-0.5 text-xs text-muted-foreground">{waiting === 1 ? 'request' : 'requests'} open · not affected by dates</p>
      </div>
      <div className="min-w-0 p-3 sm:p-4">
        <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          Joules created so far
          <InfoTip label="Joules created so far">The total of every approved “create new Joules” request.</InfoTip>
        </p>
        {loading ? <Shimmer className="mt-1 h-8 w-28" /> : <Amount value={created} digits={0} className="mt-1 text-2xl font-semibold" />}
        <p className="mt-0.5 text-xs text-muted-foreground">All time</p>
      </div>
      <div className="min-w-0 p-3 sm:p-4">
        <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          Free-Joule limit used
          <InfoTip label="Limit on free Joules">A ceiling on how many free (bonus) Joules can ever be given out in total through rewards and bonuses. When it is nearly used up the bar turns amber and then red. An engineer sets or changes it.</InfoTip>
        </p>
        {loading || !cap ? (
          <Shimmer className="mt-1 h-8 w-24" />
        ) : cap.enabled ? (
          <>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{Math.round(capPct)}%</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(capPct)} aria-label="Free Joules used">
              <div className={`h-full rounded-full ${bar}`} style={{ width: `${capPct}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{fmtJoules(cap.issuedToDate, 0)} of {fmtJoules(cap.cap, 0)} given out</p>
          </>
        ) : (
          <>
            <p className="mt-1 text-2xl font-semibold">No limit</p>
            <p className="mt-0.5 text-xs text-muted-foreground">An engineer can set a ceiling.</p>
          </>
        )}
      </div>
    </section>
  )
}

export function WalletGovernanceView({ range, tz }: { range: RangeState; tz: string }) {
  const [status, setStatus] = useState<string>('')
  const [outcome, setOutcome] = useState<string>('')
  const mint = useMintRequests(range, tz, status)
  const tf = useTwoFactorOverview()
  const attempts = useTwoFactorAttempts(range, tz, outcome)
  const overview = useWalletOverview(range, tz)
  const attemptRows = attempts.data?.pages.flatMap((p) => p.docs) ?? []
  const failedCount = attempts.data?.pages[0]?.failedCount ?? 0
  const cap = overview.data?.issuanceCap
  const created = overview.data?.mint
  const capPct = cap?.enabled ? Math.max(0, Math.min(100, cap.utilizationPct ?? (cap.cap > 0 ? (cap.issuedToDate / cap.cap) * 100 : 0))) : 0
  // Open requests are not tied to the date range: the badge, this card and the list below all use the same list.
  const open = useApprovalsWaiting()
  const openIds = new Set(open.open.map((r) => r.id))
  const waiting = open.ready ? open.total : created ? created.pendingConfirmation + created.awaitingApproval : 0

  return (
    <div className="!space-y-3 sm:!space-y-6">
      {/* A mint can only be approved by a DIFFERENT admin with 2FA — if that is impossible, say so first. */}
      {tf.data && !tf.data.canApproveMints && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3 sm:p-4 text-sm text-red-300">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div className="min-w-0">
            <p className="font-semibold">No one can approve new Joules right now</p>
            <p className="mt-0.5 break-words">Approving needs two different admins with two-step codes turned on. Only {tf.data.enabledCount} of {tf.data.totalAdmins} admins have.</p>
          </div>
        </div>
      )}

      <StatStrip
        loading={!overview.data}
        failed={overview.isError && !overview.data}
        onRetry={() => overview.refetch()}
        error={overview.error}
        waiting={waiting}
        created={created?.allTime ?? 0}
        cap={cap}
        capPct={capPct}
      />

      <div>
        <InfoPanel
          title="Creating new Joules"
          infoTitle="How creating new Joules works"
          info={
            <>
              <p>
                <b className="text-foreground">Before you start:</b> two different admins must each turn on their two-step code (see “Your two-step code” below). Until both have, nobody can approve.
              </p>
              <InfoSteps
                items={[
                  <>Admin A presses <b>Request new Joules</b> and enters the amount and a reason.</>,
                  <>We e-mail Admin A a one-time code (valid 30 minutes). Admin A pastes it on the request with <b>Confirm with e-mail code</b>.</>,
                  <>A <b>different</b> admin opens this screen, checks the amount and reason, presses <b>Approve</b> and types the 6-digit code from their authenticator app.</>,
                ]}
              />
              <p>Nothing is created until step 3, and the person who asked can never approve their own request.</p>
            </>
          }
          description="New Joules can only be added when one admin asks and a different admin approves."
          bodyClassName="p-0"
        >
          <div className="!space-y-3 border-b p-3 sm:p-5">
            <StepsExplainer />
            <Segmented size="sm" label="Request status" value={status} options={MINT_STATUSES} onChange={setStatus} />
          </div>
          <RequestMintForm />
          {open.open.length > 0 && (
            <div className="border-b bg-amber-500/5 p-2 sm:p-5">
              <p className="mb-2 px-1 text-sm font-semibold sm:mb-3">
                Open requests ({open.open.length}) <span className="font-normal text-muted-foreground">· shown whatever dates you picked</span>
              </p>
              <ul className="!space-y-2 sm:!space-y-3">
                {open.open.map((r) => (
                  <MintCard key={r.id} r={r} tz={tz} />
                ))}
              </ul>
            </div>
          )}
          {mint.isError && !mint.data ? (
            <ErrorNote className="m-3 sm:m-4" error={mint.error} what="requests" onRetry={() => mint.refetch()} />
          ) : !mint.data ? (
            <div className="!space-y-2 p-3 sm:p-4">{Array.from({ length: 3 }).map((_, i) => <Shimmer key={i} className="h-20" />)}</div>
          ) : (
            <BusyRegion busy={mint.isPlaceholderData}>
              {mint.data.docs.filter((r) => !openIds.has(r.id)).length === 0 ? (
                <EmptyState text={openIds.size > 0 ? "No other requests in this period." : "No requests in this period."} className="h-[160px]" />
              ) : (
                <>
                  <ul className="!space-y-2 p-2 sm:!space-y-3 sm:p-5">
                    {mint.data.docs.filter((r) => !openIds.has(r.id)).map((r) => (
                      <MintCard key={r.id} r={r} tz={tz} />
                    ))}
                  </ul>
                  {mint.data.totalDocs > mint.data.docs.length && <p className="border-t px-3 sm:px-4 py-2 text-xs text-muted-foreground">Showing the {mint.data.docs.length} newest of {fmtJoules(mint.data.totalDocs, 0)}. Narrow the dates to see older ones.</p>}
                </>
              )}
            </BusyRegion>
          )}
        </InfoPanel>

      </div>

      <TwoFactorPanel tz={tz} />

      <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!gap-4 lg:[&.grid]:!grid-cols-2">
        <InfoPanel
          title="Admins who can approve"
          info={
            <>
              <p>Every admin account and whether their two-step code is on. A request needs a <b className="text-foreground">different</b> admin from the one who asked, and that admin must have the code turned on.</p>
              <p>You need at least two admins showing <b className="text-foreground">Code on</b>. “Locked out” means too many wrong codes; it clears by itself after a short wait.</p>
            </>
          }
          description="Every admin and whether their two-step code is on"
          bodyClassName="p-0"
        >
          {tf.isError && !tf.data ? (
            <ErrorNote className="m-3 sm:m-4" error={tf.error} what="two-step code status" onRetry={() => tf.refetch()} />
          ) : !tf.data ? (
            <Shimmer className="m-3 sm:m-4 h-40" />
          ) : (
            <ul className="divide-y">
              {tf.data.docs.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2.5 text-sm sm:px-5">
                  <span className="min-w-0">
                    <span className="block truncate font-medium" title={a.email}>{a.name || a.email}</span>
                    <span className="block text-xs text-muted-foreground">
                      {a.approvalsCount} approval{a.approvalsCount === 1 ? '' : 's'}
                      {a.lastUsedAt && ` · last used ${fmtDateTime(a.lastUsedAt, tz)}`}
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    {a.lockedOut && <StatusPill tone="bad">Locked out</StatusPill>}
                    <StatusPill tone={a.enabled ? 'ok' : 'warn'}>{a.enabled ? 'Code on' : 'Code off'}</StatusPill>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </InfoPanel>

        <InfoPanel
          title="Code checks"
          info={<p>Every 6-digit code anyone typed for a money action (approving new Joules, bulk rewards, setting up or turning off two-step). Wrong codes and reused codes are listed too, so you can spot someone trying to guess. A code works only once.</p>}
          description={failedCount > 0 ? `${fmtJoules(failedCount, 0)} failed in this period` : 'Every code entered for a money action'}
          right={<Segmented size="sm" label="Code check result" value={outcome} options={OUTCOMES} onChange={setOutcome} />}
          bodyClassName="p-0"
        >
          {attempts.isError && attemptRows.length === 0 ? (
            <ErrorNote className="m-3 sm:m-4" error={attempts.error} what="code checks" onRetry={() => attempts.refetch()} />
          ) : attempts.isPending ? (
            <Shimmer className="m-3 sm:m-4 h-40" />
          ) : (
            <BusyRegion busy={attempts.isPlaceholderData}>
              {attemptRows.length === 0 ? (
                <EmptyState text="No codes entered in this period." className="h-[140px]" />
              ) : (
                <>
                  <ul className="divide-y">
                    {attemptRows.map((a) => {
                      const label = attemptLabel(a.context, a.success)
                      return (
                        <li key={a.id} className="!space-y-1 px-3 py-2.5 text-sm sm:px-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <StatusPill tone={label.tone} icon={a.success ? ShieldCheck : ShieldAlert}>{label.text}</StatusPill>
                            <span className="text-xs text-muted-foreground">{fmtDateTime(a.createdAt, tz)}</span>
                          </div>
                          <p className="break-words text-xs text-muted-foreground">
                            {person(a.user)} · {contextWords(a.context)}
                            {a.ip && ` · ${a.ip}`}
                          </p>
                        </li>
                      )
                    })}
                  </ul>
                  {attempts.hasNextPage && (
                    <div className="border-t p-3 text-center">
                      <button type="button" onClick={() => attempts.fetchNextPage()} disabled={attempts.isFetchingNextPage || attempts.isPlaceholderData} className="inline-flex h-9 items-center gap-2 rounded-md border bg-[hsl(var(--card))] px-3 sm:px-4 text-sm font-medium hover:bg-muted disabled:opacity-60">
                        {attempts.isFetchingNextPage && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Load more
                      </button>
                    </div>
                  )}
                </>
              )}
            </BusyRegion>
          )}
        </InfoPanel>
      </div>
    </div>
  )
}
