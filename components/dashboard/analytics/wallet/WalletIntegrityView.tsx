'use client'

import { useId, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, ChevronDown, CircleDashed, Hourglass, Loader2, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fmtAge, fmtDateTime, fmtJoules, fmtSigned, humanize } from '@/lib/wallet/format'
import { Panel } from '../admin/ui'
import { CheckHistory } from './CheckHistory'
import { useNegativeIntegrity, useOrphanIntegrity, useOutboxIntegrity, useReconciliations, useStuckEscrow, useWalletOverview } from './api'
import { Amount, BusyRegion, ErrorNote, Segmented, Shimmer, StatusPill, useTimeZone, type Tone } from './ui'
import { WalletHealthCard } from './WalletHealthCard'

const DAYS = [
  { id: '7', label: '7 days' },
  { id: '30', label: '30 days' },
  { id: '90', label: '90 days' },
] as const

type Days = 7 | 30 | 90

const ICON_CLASS: Record<'ok' | 'warn' | 'bad' | 'info' | 'muted', string> = {
  ok: 'text-emerald-400',
  warn: 'text-amber-400',
  bad: 'text-red-400',
  info: 'text-sky-400',
  muted: 'text-muted-foreground',
}

function RowIcon({ tone, loading }: { tone: Tone; loading: boolean }) {
  const cls = cn('h-5 w-5 shrink-0', loading ? 'text-muted-foreground' : ICON_CLASS[tone])
  if (loading) return <Loader2 className={cn(cls, 'animate-spin')} aria-hidden />
  if (tone === 'ok') return <CheckCircle2 className={cls} aria-hidden />
  if (tone === 'bad') return <XCircle className={cls} aria-hidden />
  if (tone === 'muted') return <CircleDashed className={cls} aria-hidden />
  return <AlertTriangle className={cls} aria-hidden />
}

/**
 * One check. A row that found something is open by default; a clear row collapses to a single green line. The admin can
 * still toggle either way. `busy` marks the data as belonging to the previous look-back window.
 */
function CheckRow({
  title,
  description,
  count,
  countTone = 'bad',
  clearText,
  loading,
  busy = false,
  defaultOpen,
  error,
  children,
}: {
  title: string
  description?: string
  /** undefined while loading or on error */
  count: number | undefined
  countTone?: Tone
  clearText: string
  loading: boolean
  busy?: boolean
  /** open even when nothing was found (the history strip is the content, not a list of problems) */
  defaultOpen?: boolean
  error?: ReactNode
  children: ReactNode
}) {
  const [override, setOverride] = useState<boolean | null>(null)
  const bodyId = useId()
  const found = (count ?? 0) > 0
  const open = override ?? (defaultOpen || found)
  const tone: Tone = count === undefined ? 'muted' : found ? countTone : 'ok'
  const canExpand = !loading && !error

  return (
    <section className="min-w-0" aria-label={title}>
      <button
        type="button"
        aria-expanded={canExpand ? open : false}
        aria-controls={bodyId}
        disabled={!canExpand}
        onClick={() => setOverride(!open)}
        className="flex w-full items-start gap-3 px-3 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary disabled:cursor-default disabled:hover:bg-transparent sm:px-5"
      >
        <span className="mt-0.5"><RowIcon tone={tone} loading={loading} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{title}</span>
          <span className={cn('mt-0.5 block text-xs', count !== undefined && !found ? 'text-emerald-400' : 'text-muted-foreground')}>
            {count !== undefined && !found ? clearText : description}
          </span>
        </span>
        {count !== undefined && <StatusPill tone={found ? countTone : 'ok'} className="shrink-0">{found ? `${fmtJoules(count, 0)} found` : 'Clear'}</StatusPill>}
        <ChevronDown className={cn('mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180', !canExpand && 'opacity-0')} aria-hidden />
      </button>
      <div id={bodyId} hidden={!open || !canExpand}>
        <BusyRegion busy={busy}>{children}</BusyRegion>
      </div>
      {error && <div className="px-3 pb-3 sm:px-5">{error}</div>}
      {loading && <div className="px-3 pb-3 sm:px-5"><Shimmer className="h-16" /></div>}
    </section>
  )
}

const Items = ({ children }: { children: ReactNode }) => <ul className="divide-y border-t bg-background/30">{children}</ul>
const Item = ({ children }: { children: ReactNode }) => <li className="min-w-0 break-words px-3 py-2.5 text-sm sm:px-5">{children}</li>
const Mono = ({ children }: { children: ReactNode }) => <span className="mt-0.5 block break-all font-mono text-xs text-muted-foreground">{children}</span>

export function WalletIntegrityView() {
  const { tz } = useTimeZone()
  const [days, setDays] = useState<'7' | '30' | '90'>('30')
  const n = Number(days) as Days

  const overview = useWalletOverview({ kind: 'preset', preset: '30d' }, tz)
  const outbox = useOutboxIntegrity()
  const orphans = useOrphanIntegrity(n)
  const negative = useNegativeIntegrity(n)
  const stuck = useStuckEscrow(14)
  const recon = useReconciliations({ kind: 'preset', preset: `${n}d` }, tz)

  const orphanCount = orphans.data ? orphans.data.orphanCount + orphans.data.payoutOrphanCount : undefined
  const negativeCount = negative.data ? negative.data.currentlyNegative.length + negative.data.historicalExcursionCount : undefined
  const reconCount = recon.data ? recon.data.summary.drift + recon.data.summary.errors : undefined

  return (
    <div className="!space-y-3 sm:!space-y-6">
      <WalletHealthCard overview={overview.data} tz={tz} />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-sm font-medium">Look back</span>
          <Segmented label="Look back" value={days} options={DAYS} onChange={(v) => setDays(v as '7' | '30' | '90')} />
        </div>
        <p className="min-w-0 text-xs text-muted-foreground">Applies to the balance check history and the checks below.</p>
      </div>

      <Panel
        title="Balance check history"
        description={
          reconCount === undefined
            ? 'The regular check re-adds every balance and compares it with the transaction record (00:00, 06:00, 12:00 and 18:00 UTC).'
            : reconCount === 0
              ? `Wallet is balanced: every check in the last ${n} days matched. The check re-adds every balance and compares it with the transaction record (00:00, 06:00, 12:00 and 18:00 UTC).`
              : `${reconCount} check${reconCount === 1 ? '' : 's'} in the last ${n} days found a gap or failed. Open the latest result below.`
        }
      >
        <CheckHistory days={n} tz={tz} />
      </Panel>

      <Panel title="Checks" description="Each one should be clear. Open a row to see what was found." bodyClassName="p-0">
        <div className="divide-y">
          <CheckRow
            title="Still being recorded"
            description="Payments that happened but whose record is still being written."
            count={outbox.data?.count}
            countTone="warn"
            clearText="Every payment has been recorded."
            loading={outbox.isPending}
            error={outbox.isError && !outbox.data ? <ErrorNote error={outbox.error} what="this check" onRetry={() => outbox.refetch()} /> : undefined}
          >
            {outbox.data && (
              <Items>
                {outbox.data.items.map((i) => (
                  <Item key={i.key}>
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words font-medium" title={i.email ?? undefined}>{i.name || i.email || i.userId}</span>
                      <span className="flex items-center gap-2">
                        {i.stalled && <StatusPill tone="bad">Stuck</StatusPill>}
                        <Amount value={i.deltaJoules} signed />
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {i.category ? humanize(i.category) : 'Payment'} · waiting {fmtAge(i.ageSeconds)} · tried {i.tries} {i.tries === 1 ? 'time' : 'times'}
                    </span>
                    <details className="mt-1 text-xs text-muted-foreground">
                      <summary className="cursor-pointer select-none">Details</summary>
                      <Mono>{i.key}</Mono>
                    </details>
                  </Item>
                ))}
                {outbox.data.truncated && <li className="px-3 py-2 text-xs text-muted-foreground sm:px-5">Showing the oldest {outbox.data.items.length}.</li>}
              </Items>
            )}
          </CheckRow>

          <CheckRow
            title="Purchases or payouts with no record"
            description={`Completed in the last ${n} days but missing from the transaction record.`}
            count={orphanCount}
            clearText={orphans.data ? `All ${fmtJoules(orphans.data.ordersScanned + orphans.data.payoutsScanned, 0)} completed purchases and payouts are recorded.` : ''}
            loading={orphans.isPending}
            busy={orphans.isPlaceholderData}
            error={orphans.isError && !orphans.data ? <ErrorNote error={orphans.error} what="this check" onRetry={() => orphans.refetch()} /> : undefined}
          >
            {orphans.data && (
              <Items>
                {orphans.data.orphans.map((o) => (
                  <Item key={o.orderId}>
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span>Purchase · {fmtJoules(o.totalCoins, 0)} Joules for ₹{fmtJoules(o.total)}</span>
                      <span className="text-xs text-muted-foreground">{fmtDateTime(o.completedAt, tz)}</span>
                    </span>
                    <Mono>{o.orderId}</Mono>
                  </Item>
                ))}
                {orphans.data.payoutOrphans.map((p) => (
                  <Item key={p.payoutId}>
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span>Payout · {fmtJoules(p.amount)} Joules</span>
                      <span className="text-xs text-muted-foreground">{fmtDateTime(p.completedAt, tz)}</span>
                    </span>
                    <Mono>{p.payoutId}</Mono>
                  </Item>
                ))}
                {(orphans.data.truncated || orphans.data.payoutsTruncated || orphans.data.scanCapped) && (
                  <li className="px-3 py-2 text-xs text-muted-foreground sm:px-5">There may be more. Shorten the look-back to see them all.</li>
                )}
              </Items>
            )}
          </CheckRow>

          <CheckRow
            title="Balances that went below zero"
            description={`Anyone below zero now, or who dipped below zero in the last ${n} days.`}
            count={negativeCount}
            clearText={negative.data ? `No balance went below zero. ${fmtJoules(negative.data.usersScanned, 0)} accounts checked.` : ''}
            loading={negative.isPending}
            busy={negative.isPlaceholderData}
            error={negative.isError && !negative.data ? <ErrorNote error={negative.error} what="this check" onRetry={() => negative.refetch()} /> : undefined}
          >
            {negative.data && (
              <Items>
                {negative.data.currentlyNegative.map((u) => (
                  <Item key={`now-${u.userId}`}>
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words font-medium" title={u.email}>{u.name || u.email}</span>
                      <span className="flex items-center gap-2"><StatusPill tone="bad">Below zero now</StatusPill><Amount value={u.balance} signed /></span>
                    </span>
                  </Item>
                ))}
                {negative.data.historicalExcursions.map((u) => (
                  <Item key={`was-${u.userId}`}>
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words font-medium" title={u.email}>{u.name || u.email}</span>
                      <span className="flex items-center gap-2"><StatusPill tone="warn">Was below zero</StatusPill><span className="text-xs tabular-nums">low {fmtSigned(u.minBalance)}</span></span>
                    </span>
                    <span className="block text-xs text-muted-foreground">Now {fmtJoules(u.currentBalance)} · dipped {fmtDateTime(u.dippedAt, tz)}</span>
                  </Item>
                ))}
              </Items>
            )}
          </CheckRow>

          <CheckRow
            title="Bounty money sitting idle (14+ days)"
            description="Funded milestones nobody has paid out or refunded for 14+ days."
            count={stuck.data?.stuck.length}
            countTone="warn"
            clearText="No bounty money has been idle that long."
            loading={stuck.isPending}
            error={stuck.isError && !stuck.data ? <ErrorNote error={stuck.error} what="this check" onRetry={() => stuck.refetch()} /> : undefined}
          >
            {stuck.data && (
              <Items>
                {stuck.data.stuck.map((b) => (
                  <Item key={b.bountyId}>
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words font-medium" title={b.title}>{b.title}</span>
                      <Amount value={b.escrowedAmount} />
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{b.escrowedPhaseCount} milestone{b.escrowedPhaseCount === 1 ? '' : 's'} held</span>
                      <StatusPill tone={b.daysStale >= 60 ? 'bad' : 'warn'} icon={Hourglass}>{b.daysStale} days idle</StatusPill>
                      <span className="min-w-0 break-words">{b.funder?.name || b.funder?.email}</span>
                    </span>
                  </Item>
                ))}
                {stuck.data.truncated && <li className="px-3 py-2 text-xs text-muted-foreground sm:px-5">Showing the oldest {stuck.data.stuck.length}.</li>}
              </Items>
            )}
          </CheckRow>

        </div>
      </Panel>
    </div>
  )
}
