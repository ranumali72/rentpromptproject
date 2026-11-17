'use client'

import { useMemo, useState } from 'react'
import { HeartPulse, LayoutDashboard, Loader2, ReceiptText, ShieldCheck, UserSearch } from 'lucide-react'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { useAnalyticsFilter } from '@/app/hooks/use-analytics'
import { MAX_CUSTOM_DAYS, todayInZone, type RangeState } from '@/lib/wallet/filters'
import { GlossaryDialog, TabSubtitle } from './WalletGuide'
import { WalletGovernanceView } from './WalletGovernanceView'
import { WalletIntegrityView } from './WalletIntegrityView'
import { WalletOverviewView } from './WalletOverviewView'
import { WalletPeopleView } from './WalletPeopleView'
import { WalletStatementView } from './WalletStatementView'
import { ApprovalsBadge, ApprovalsNotice } from './approvalsWaiting'
import { Shimmer, UpdatingBar, WalletTabs, useTimeZone } from './ui'

const VIEWS = [
  { id: 'overview', label: 'Summary', icon: LayoutDashboard },
  { id: 'statement', label: 'Transactions', icon: ReceiptText },
  { id: 'people', label: 'Find a user', icon: UserSearch },
  { id: 'integrity', label: 'Health checks', icon: HeartPulse },
  { id: 'governance', label: 'Mint & security', icon: ShieldCheck },
] as const

type ViewId = (typeof VIEWS)[number]['id']

// A count on "Mint & security" when a request to create new Joules is open, so nobody has to open the tab to find out.
const OPTIONS = VIEWS.map((v) => (v.id === 'governance' ? { ...v, badge: <ApprovalsBadge /> } : v))

const hhmm = (d: Date, tz: string): string => {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
  } catch {
    return d.toISOString().slice(11, 16)
  }
}


const ymdAdd = (ymd: string, days: number): string => {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

const spanDays = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1

/** True when the page's custom range is longer than the wallet can read, so the wallet shows only its last 366 days. */
export const isCutCustomRange = (range: string, from: string | undefined | null, to: string | undefined | null): boolean =>
  range === 'custom' && !!from && !!to && spanDays(from, to) > MAX_CUSTOM_DAYS

/**
 * The page-wide range as the wallet understands it, cut the SAME way as every other admin tab: an `Nd` preset (7d, 30d,
 * 60d, 90d, 180d, 365d) is N whole calendar days in the admin's time zone including today, sent as from/to (the wallet's
 * own presets would be rolling N×24 h windows and disagree with the other tabs at the edges). 24h stays rolling and
 * "all" stays open; a custom range longer than the wallet reads (366 days) keeps its last 366 days.
 */
function toWalletRange(range: string, from: string | undefined | null, to: string | undefined | null, tz: string): RangeState {
  if (range === 'custom' && from && to) {
    return { kind: 'custom', from: isCutCustomRange(range, from, to) ? ymdAdd(to, -(MAX_CUSTOM_DAYS - 1)) : from, to }
  }
  if (range === '24h' || range === 'all') return { kind: 'preset', preset: range }
  const days = parseInt(range, 10)
  if (Number.isFinite(days) && days > 0) {
    const today = todayInZone(tz)
    return { kind: 'custom', from: ymdAdd(today, -(Math.min(days, MAX_CUSTOM_DAYS) - 1)), to: today }
  }
  return { kind: 'preset', preset: '30d' }
}

/** The platform wallet: one shared date range, five focused views. Only the open view fetches anything. */
export function WalletTab() {
  const { tz, ready } = useTimeZone()
  const [view, setView] = useState<ViewId>('overview')
  // One date range for the whole admin page: the control at the top decides, the wallet just follows it.
  const global = useAnalyticsFilter()
  const range = useMemo(() => toWalletRange(global.range, global.from, global.to, tz), [global.range, global.from, global.to, tz])
  const cut = isCutCustomRange(global.range, global.from, global.to)
  const queryClient = useQueryClient()

  // First loads of a new key only (data === undefined): ignores the 60/90 s background polls, so the bar means "your change is loading".
  const applying = useIsFetching({ queryKey: ['wallet'], predicate: (q) => q.state.data === undefined && q.queryKey[1] !== 'approvals' && q.queryKey[1] !== 'me' }) > 0
  // Any wallet request at all, including quiet background refreshes: only drives the small "Updated" spinner.
  const fetching = useIsFetching({ queryKey: ['wallet'] }) > 0


  // The newest successful fetch among the wallet queries (recomputed whenever `fetching` flips, which re-renders this component).
  const lastUpdate = Math.max(0, ...queryClient.getQueryCache().findAll({ queryKey: ['wallet'] }).map((q) => q.state.dataUpdatedAt))
  const updatedAt = lastUpdate > 0 ? new Date(lastUpdate) : null

  // The viewer's time zone decides where a "day" starts, so nothing is requested until it is known.
  if (!ready) return <Shimmer className="h-64" />

  return (
    // The dashboard shell sets white-space: nowrap on an ancestor; text here must wrap instead of running off a card.
    <div className="min-w-0 !space-y-3 whitespace-normal sm:!space-y-6 [&_.bg-card]:!m-0 [&_section.bg-card]:!p-0 [&_section>header_h3]:!text-sm">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="!text-xl font-semibold">Wallet</h2>
          <p className="text-sm text-muted-foreground">Joules on the platform: how many exist, where they are, and how they move.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
            {fetching && <Loader2 className="h-3 w-3 animate-spin" aria-hidden />}
            {updatedAt ? `Updated ${hhmm(updatedAt, tz)}` : ''}
          </span>
          <GlossaryDialog />
        </div>
      </div>

      <div className="!space-y-2">
        <WalletTabs<ViewId> label="Wallet sections" value={view} options={OPTIONS} onChange={setView} />
        <TabSubtitle view={view} />
        {cut && range.kind === 'custom' && (
          <p role="note" className="text-xs text-amber-700 dark:text-amber-400">
            The wallet reads at most {MAX_CUSTOM_DAYS} days: showing {range.from} to {range.to}, the last {MAX_CUSTOM_DAYS} days of the selected range.
          </p>
        )}
      </div>

      <div role="tabpanel" id="wallet-panel" aria-labelledby={`wallet-tab-${view}`} className="min-w-0 !space-y-3 sm:!space-y-6">
        <UpdatingBar active={applying} />
        {view !== 'governance' && <ApprovalsNotice onOpen={() => setView('governance')} />}

        {view === 'overview' && <WalletOverviewView range={range} tz={tz} onOpenChecks={() => setView('integrity')} />}
        {view === 'statement' && <WalletStatementView range={range} tz={tz} />}
        {view === 'governance' && <WalletGovernanceView range={range} tz={tz} />}
        {view === 'integrity' && <WalletIntegrityView />}
        {view === 'people' && <WalletPeopleView tz={tz} />}
      </div>
    </div>
  )
}
