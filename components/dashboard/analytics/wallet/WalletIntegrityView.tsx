'use client'

import { useState, type ReactNode } from 'react'
import { CheckCircle2, Gauge, Hourglass, PackageX, ReceiptText, TrendingDown } from 'lucide-react'
import { fmtAge, fmtDateTime, fmtJoules, fmtSigned } from '@/lib/wallet/format'
import { EmptyState, Panel } from '../admin/ui'
import { useNegativeIntegrity, useOrphanIntegrity, useOutboxIntegrity, useStuckEscrow } from './api'
import { Amount, ErrorNote, Segmented, Shimmer, StatusPill } from './ui'

const DAYS = [
  { id: '7', label: '7 days' },
  { id: '30', label: '30 days' },
  { id: '90', label: '90 days' },
] as const

/** Shown when a check finds nothing: an explicit "all clear" reads very differently from an empty box. */
const AllClear = ({ text }: { text: string }) => (
  <div className="flex items-center gap-2 px-4 py-6 text-sm text-emerald-400">
    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> {text}
  </div>
)

const Row = ({ children }: { children: ReactNode }) => <li className="min-w-0 break-words px-4 py-2.5 text-sm">{children}</li>

function CountPill({ n, loading, bad = true }: { n: number | undefined; loading: boolean; bad?: boolean }) {
  if (loading || n === undefined) return null
  return <StatusPill tone={n === 0 ? 'ok' : bad ? 'bad' : 'warn'}>{n === 0 ? 'Clear' : `${fmtJoules(n, 0)} found`}</StatusPill>
}

export function WalletIntegrityView() {
  const [days, setDays] = useState<'7' | '30' | '90'>('30')
  const n = Number(days)
  const outbox = useOutboxIntegrity()
  const orphans = useOrphanIntegrity(n)
  const negative = useNegativeIntegrity(n)
  const stuck = useStuckEscrow(14)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-sm text-muted-foreground">
          The nightly check proves the totals add up. These look for the problems a total can hide: a movement that never reached the ledger, one person overdrawn while another is over-credited, money left sitting in escrow.
        </p>
        <Segmented label="Look-back window" value={days} options={DAYS} onChange={(v) => setDays(v as '7' | '30' | '90')} />
      </div>

      <Panel
        title="Movements waiting to reach the ledger"
        description="Normally empty. A crash or a ledger outage can strand one; a background job finishes it within about a minute."
        icon={Gauge}
        iconClass="text-indigo-500"
        right={<CountPill n={outbox.data?.count} loading={outbox.isPending} bad={false} />}
        bodyClassName="p-0"
      >
        {outbox.isError && !outbox.data ? (
          <ErrorNote className="m-4" error={outbox.error} what="the outbox" onRetry={() => outbox.refetch()} />
        ) : !outbox.data ? (
          <Shimmer className="m-4 h-24" />
        ) : outbox.data.count === 0 ? (
          <AllClear text="Every movement has reached the ledger." />
        ) : (
          <ul className="divide-y">
            {outbox.data.items.map((i) => (
              <Row key={i.key}>
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-medium" title={i.email ?? undefined}>{i.name || i.email || i.userId}</span>
                  <span className="flex items-center gap-2">
                    {i.stalled && <StatusPill tone="bad">Stalled</StatusPill>}
                    <Amount value={i.deltaJoules} signed />
                  </span>
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {i.category ? i.category.replace(/_/g, ' ') : 'movement'} · waiting {fmtAge(i.ageSeconds)} · {i.tries} retr{i.tries === 1 ? 'y' : 'ies'}
                </span>
                <span className="mt-0.5 block break-all font-mono text-[10px] text-muted-foreground">{i.key}</span>
              </Row>
            ))}
            {outbox.data.truncated && <li className="px-4 py-2 text-xs text-muted-foreground">Showing the oldest {outbox.data.items.length}.</li>}
          </ul>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Purchases and payouts missing from the ledger"
          description={`Completed in the last ${n} days with no matching entry`}
          icon={ReceiptText}
          iconClass="text-amber-500"
          right={<CountPill n={orphans.data ? orphans.data.orphanCount + orphans.data.payoutOrphanCount : undefined} loading={orphans.isPending} />}
          bodyClassName="p-0"
        >
          {orphans.isError && !orphans.data ? (
            <ErrorNote className="m-4" error={orphans.error} what="the orphan check" onRetry={() => orphans.refetch()} />
          ) : !orphans.data ? (
            <Shimmer className="m-4 h-24" />
          ) : orphans.data.orphanCount + orphans.data.payoutOrphanCount === 0 ? (
            <AllClear text={`All ${fmtJoules(orphans.data.ordersScanned + orphans.data.payoutsScanned, 0)} completed orders and payouts are in the ledger.`} />
          ) : (
            <ul className="divide-y">
              {orphans.data.orphans.map((o) => (
                <Row key={o.orderId}>
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span>Order · {fmtJoules(o.totalCoins, 0)} Joules for ₹{fmtJoules(o.total)}</span>
                    <span className="text-xs text-muted-foreground">{fmtDateTime(o.completedAt, 'UTC')}</span>
                  </span>
                  <span className="block break-all font-mono text-[10px] text-muted-foreground">{o.orderId}</span>
                </Row>
              ))}
              {orphans.data.payoutOrphans.map((p) => (
                <Row key={p.payoutId}>
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span>Payout · {fmtJoules(p.amount)} Joules</span>
                    <span className="text-xs text-muted-foreground">{fmtDateTime(p.completedAt, 'UTC')}</span>
                  </span>
                  <span className="block break-all font-mono text-[10px] text-muted-foreground">{p.payoutId}</span>
                </Row>
              ))}
              {(orphans.data.truncated || orphans.data.payoutsTruncated || orphans.data.scanCapped) && <li className="px-4 py-2 text-xs text-muted-foreground">More may exist — shorten the look-back window to see them all.</li>}
            </ul>
          )}
        </Panel>

        <Panel
          title="Overdrawn balances"
          description={`Anyone below zero now, or who dipped below zero in the last ${n} days`}
          icon={TrendingDown}
          iconClass="text-red-500"
          right={<CountPill n={negative.data ? negative.data.currentlyNegative.length + negative.data.historicalExcursionCount : undefined} loading={negative.isPending} />}
          bodyClassName="p-0"
        >
          {negative.isError && !negative.data ? (
            <ErrorNote className="m-4" error={negative.error} what="the balance check" onRetry={() => negative.refetch()} />
          ) : !negative.data ? (
            <Shimmer className="m-4 h-24" />
          ) : negative.data.currentlyNegative.length + negative.data.historicalExcursionCount === 0 ? (
            <AllClear text={`No balance went below zero. ${fmtJoules(negative.data.usersScanned, 0)} active accounts checked.`} />
          ) : (
            <ul className="divide-y">
              {negative.data.currentlyNegative.map((u) => (
                <Row key={`now-${u.userId}`}>
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-medium" title={u.email}>{u.name || u.email}</span>
                    <span className="flex items-center gap-2"><StatusPill tone="bad">Negative now</StatusPill><Amount value={u.balance} signed /></span>
                  </span>
                </Row>
              ))}
              {negative.data.historicalExcursions.map((u) => (
                <Row key={`was-${u.userId}`}>
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-medium" title={u.email}>{u.name || u.email}</span>
                    <span className="flex items-center gap-2"><StatusPill tone="warn">Was overdrawn</StatusPill><span className="text-xs tabular-nums">low {fmtSigned(u.minBalance)}</span></span>
                  </span>
                  <span className="block text-xs text-muted-foreground">Now {fmtJoules(u.currentBalance)} · dipped {fmtDateTime(u.dippedAt, 'UTC')}</span>
                </Row>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Escrow with no activity"
        description="Funded bounty milestones nobody has released or refunded for 14+ days"
        icon={PackageX}
        iconClass="text-amber-500"
        right={<CountPill n={stuck.data?.stuck.length} loading={stuck.isPending} bad={false} />}
        bodyClassName="p-0"
      >
        {stuck.isError && !stuck.data ? (
          <ErrorNote className="m-4" error={stuck.error} what="the escrow check" onRetry={() => stuck.refetch()} />
        ) : !stuck.data ? (
          <Shimmer className="m-4 h-24" />
        ) : stuck.data.stuck.length === 0 ? (
          <AllClear text="No funded milestone has been idle that long." />
        ) : (
          <ul className="divide-y">
            {stuck.data.stuck.map((b) => (
              <Row key={b.bountyId}>
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-medium" title={b.title}>{b.title}</span>
                  <Amount value={b.escrowedAmount} />
                </span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{b.escrowedPhaseCount} milestone{b.escrowedPhaseCount === 1 ? '' : 's'} held</span>
                  <StatusPill tone={b.daysStale >= 60 ? 'bad' : 'warn'} icon={Hourglass}>{b.daysStale} days idle</StatusPill>
                  <span className="truncate">{b.funder?.name || b.funder?.email}</span>
                </span>
              </Row>
            ))}
            {stuck.data.truncated && <li className="px-4 py-2 text-xs text-muted-foreground">Showing the oldest {stuck.data.stuck.length}.</li>}
          </ul>
        )}
      </Panel>
    </div>
  )
}
