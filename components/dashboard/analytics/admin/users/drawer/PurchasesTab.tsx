'use client'
import { Receipt, Wallet } from 'lucide-react'
import { dateTimeInTz, useAnalyticsFilter } from '@/app/hooks/use-analytics'
import { useAdminUserInsights } from '@/app/hooks/use-admin-users'
import { humanize } from '../../adminTable'
import { JouleAmount } from '../../tableParts'
import { EmptyState, fmtFull, Panel } from '../../ui'
import { Pill } from '../cells'
import type { AdminUserPurchases } from '../activityTypes'
import { MiniStat, QueryBoundary } from './shared'

const statusColor = (s: string) => (/paid|complete|success|captured/i.test(s) ? '#22c55e' : /fail|declin|denied|cancel|expired/i.test(s) ? '#ef4444' : '#f59e0b')

/** Credit and debit bars for one wallet category, scaled against the largest movement shown. */
function CategoryBars({ rows }: { rows: AdminUserPurchases['wallet']['byCategory'] }) {
  const max = Math.max(1, ...rows.flatMap((r) => [r.credit, r.debit]))
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.category}>
          <p className="mb-1 flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-medium" title={r.label}>{r.label}</span>
            <span className="flex shrink-0 gap-3 tabular-nums">
              {r.credit > 0 && <span className="text-green-600 dark:text-green-400">+{fmtFull(r.credit, 0)}</span>}
              {r.debit > 0 && <span className="text-red-600 dark:text-red-400">−{fmtFull(r.debit, 0)}</span>}
            </span>
          </p>
          <div className="space-y-0.5" aria-hidden>
            {r.credit > 0 && <div className="h-1.5 rounded-full bg-green-500/70" style={{ width: `${Math.max(2, (r.credit / max) * 100)}%` }} />}
            {r.debit > 0 && <div className="h-1.5 rounded-full bg-red-500/70" style={{ width: `${Math.max(2, (r.debit / max) * 100)}%` }} />}
          </div>
        </li>
      ))}
    </ul>
  )
}

export function PurchasesTab({ userRef }: { userRef: string }) {
  const { tz } = useAnalyticsFilter()
  const query = useAdminUserInsights(userRef, 'purchases')
  return (
    <QueryBoundary query={query}>
      {(p) => (
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <MiniStat label="Paid orders (lifetime)" value={fmtFull(p.totals.paidOrders, 0)} />
            <MiniStat label="Lifetime paid" value={p.totals.lifetimeInr > 0 ? `₹${fmtFull(p.totals.lifetimeInr, 0)}` : '—'} />
            <MiniStat label="Balance" value={p.wallet.balance === null ? '—' : <JouleAmount value={p.wallet.balance} />} />
            <MiniStat label="Not withdrawable" value={p.wallet.nonWithdrawable === null ? '—' : <JouleAmount value={p.wallet.nonWithdrawable} />} />
          </dl>

          <Panel title="Recent orders" description="Latest 20" icon={Receipt} iconClass="text-emerald-500" bodyClassName="p-0">
            {p.orders.length === 0 ? (
              <EmptyState text="No orders yet" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <caption className="sr-only">Most recent orders</caption>
                  <thead className="border-b bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-3 py-2 text-left font-medium">Date</th>
                      <th scope="col" className="px-3 py-2 text-left font-medium">What</th>
                      <th scope="col" className="px-3 py-2 text-left font-medium">Status</th>
                      <th scope="col" className="px-3 py-2 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {p.orders.map((o) => (
                      <tr key={o.id} className="h-11">
                        <td className="whitespace-nowrap px-3 py-2 text-xs tabular-nums text-muted-foreground" suppressHydrationWarning>{dateTimeInTz(o.createdAt, tz).slice(0, 16)}</td>
                        <td className="px-3 py-2 text-xs">
                          {humanize(o.orderType) || '—'}
                          {(o.gateway || o.couponUsed) && <span className="text-muted-foreground"> · {[o.gateway && humanize(o.gateway), o.couponUsed && 'coupon'].filter(Boolean).join(' · ')}</span>}
                        </td>
                        <td className="px-3 py-2"><Pill color={statusColor(o.status)} label={humanize(o.status) || '—'} /></td>
                        <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                          {o.total !== null ? `₹${fmtFull(o.total, 2)}` : o.totalCoins !== null ? <JouleAmount value={o.totalCoins} /> : '—'}
                          {o.total !== null && o.totalCoins !== null && <span className="ml-2 text-xs text-muted-foreground"><JouleAmount value={o.totalCoins} /></span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Wallet movement" description="Last 90 days, by transaction category · course sales and staff corrections left out" icon={Wallet} iconClass="text-green-600">
            {p.wallet.byCategory.length === 0 ? <EmptyState text="No wallet movement" className="py-6" /> : <CategoryBars rows={p.wallet.byCategory} />}
          </Panel>
        </div>
      )}
    </QueryBoundary>
  )
}
