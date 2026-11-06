'use client'
import { Layers, Package } from 'lucide-react'
import { AdminContentPerformance } from '../../AdminContentPerformance'
import { StatusStackedBars } from '../charts'
import { fmtFull, KpiCard, KpiSkeleton, Panel, STATUS_COLORS, type AdminTabProps } from '../ui'
import { INVENTORY_META, inventoryRows } from './OverviewTab'

export function ContentTab({ stats, range, loading, windowLabel }: AdminTabProps) {
  const inv = stats?.inventory
  const rows = inventoryRows(inv)
  // Server-provided inventory totals when present; summing the per-type rows is only the fallback.
  const totals = inv?.totals
  const sum = (k: 'approved' | 'pending' | 'denied') => totals?.[k] ?? rows.reduce((a, r) => a + r[k], 0)
  // Fallback uses the same per-type `total` the table column shows (bounties' total includes completed/expired).
  const grand = totals?.total ?? INVENTORY_META.reduce((a, m) => a + (inv?.[m.key]?.total ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard title="Total items" value={fmtFull(grand, 0)} sub="Created in window, all content types" hint={windowLabel} icon={Package} accent="text-indigo-500" tint="bg-indigo-500/10" />
            <KpiCard title="Live" value={fmtFull(sum('approved'), 0)} sub="Approved / published" icon={Layers} accent="text-emerald-500" tint="bg-emerald-500/10" />
            <KpiCard title="Pending review" value={fmtFull(sum('pending'), 0)} sub="Waiting on a moderator" icon={Layers} accent="text-amber-500" tint="bg-amber-500/10" />
            <KpiCard title="Rejected" value={fmtFull(sum('denied'), 0)} sub="Denied / hidden / cancelled" icon={Layers} accent="text-red-500" tint="bg-red-500/10" />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Panel className="lg:col-span-3" title="Inventory by status" description={`Items created in the window, per content type · ${windowLabel}`} icon={Layers} iconClass="text-purple-500">
          {loading ? <div className="h-[340px] animate-pulse rounded-lg bg-muted/50" /> : <StatusStackedBars rows={rows} />}
        </Panel>

        <Panel className="lg:col-span-2" title="Inventory breakdown" description={`Exact counts · created in ${windowLabel}`} icon={Package} iconClass="text-indigo-500" bodyClassName="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-[10px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Type</th>
                <th className="px-2 py-2 text-right font-medium">Total</th>
                <th className="px-2 py-2 text-right font-medium" style={{ color: STATUS_COLORS.approved }}>Live</th>
                <th className="px-2 py-2 text-right font-medium" style={{ color: STATUS_COLORS.pending }}>Pend.</th>
                <th className="px-3 py-2 text-right font-medium" style={{ color: STATUS_COLORS.denied }}>Rej.</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {INVENTORY_META.map(({ key, label, icon: Icon }) => {
                const c = inv?.[key] ?? {}
                return (
                  <tr key={key} className="hover:bg-muted/40">
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" /> {label}
                      </span>
                      {key === 'bounties' && (c.completed > 0 || c.expired > 0) && (
                        <span className="ml-6 block text-[10px] text-muted-foreground">
                          {c.completed ?? 0} completed · {c.expired ?? 0} expired
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right font-semibold tabular-nums">{fmtFull(c.total, 0)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-emerald-600">{fmtFull(c.approved, 0)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-amber-600">{fmtFull(c.pending, 0)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-red-500">{fmtFull(c.denied, 0)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Panel>
      </div>

      {/* topModels is window-aware on servers that tag it (metric: 'runs') or ship the joulesIssued overview with it;
          older servers send lifetime usageCount, which is labelled as such. */}
      <AdminContentPerformance
        stats={stats?.leaderboards}
        windowLabel={windowLabel}
        modelsWindowed={
          range === 'all' ||
          Boolean(stats?.leaderboards?.topModels?.some?.((m: any) => m?.metric === 'runs' || m?.windowed === true)) ||
          Boolean(stats?.overview?.joulesIssued)
        }
      />
    </div>
  )
}
