'use client'

import { useMemo, useState } from 'react'
import { HeartPulse, LayoutDashboard, Loader2, ReceiptText, ShieldCheck, UserSearch } from 'lucide-react'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { useAnalyticsFilter } from '@/app/hooks/use-analytics'
import { MAX_CUSTOM_DAYS, RANGE_PRESETS, todayInZone, type PresetId, type RangeState } from '@/lib/wallet/filters'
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
const isWalletPreset = (r: string): r is PresetId => RANGE_PRESETS.some((p) => p.id === r)

/** The page-wide range as the wallet understands it: its own presets pass through; 60d / 180d and over-long custom ranges become whole-day custom ranges (the wallet reads at most 366 days). */
function toWalletRange(range: string, from: string | undefined | null, to: string | undefined | null, tz: string): RangeState {
  if (range === 'custom' && from && to) {
    const span = Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1
    return { kind: 'custom', from: span > MAX_CUSTOM_DAYS ? ymdAdd(to, -(MAX_CUSTOM_DAYS - 1)) : from, to }
  }
  if (isWalletPreset(range)) return { kind: 'preset', preset: range }
  const days = parseInt(range, 10)
  if (Number.isFinite(days) && days > 0) {
    const today = todayInZone(tz)
    return { kind: 'custom', from: ymdAdd(today, -(days - 1)), to: today }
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
