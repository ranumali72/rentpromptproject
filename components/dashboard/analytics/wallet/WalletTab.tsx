'use client'

import { useState } from 'react'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { Loader2, RefreshCw } from 'lucide-react'
import { defaultFilters, type RangeState } from '@/lib/wallet/filters'
import { GlossaryDialog, TabSubtitle } from './WalletGuide'
import { WalletFilterBar } from './WalletFilterBar'
import { WalletGovernanceView } from './WalletGovernanceView'
import { WalletIntegrityView } from './WalletIntegrityView'
import { WalletOverviewView } from './WalletOverviewView'
import { WalletPeopleView } from './WalletPeopleView'
import { WalletStatementView } from './WalletStatementView'
import { ApprovalsBadge, ApprovalsNotice } from './approvalsWaiting'
import { Shimmer, UpdatingBar, WalletTabs, useTimeZone } from './ui'

const VIEWS = [
  { id: 'overview', label: 'Summary' },
  { id: 'statement', label: 'Transactions' },
  { id: 'people', label: 'Look up a user' },
  { id: 'integrity', label: 'Health checks' },
  { id: 'governance', label: 'Approvals & security' },
] as const

type ViewId = (typeof VIEWS)[number]['id']

// A count on "Approvals & security" when a request to create new Joules is open, so nobody has to open the tab to find out.
const OPTIONS = VIEWS.map((v) => (v.id === 'governance' ? { ...v, badge: <ApprovalsBadge /> } : v))

const hhmm = (d: Date, tz: string): string => {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
  } catch {
    return d.toISOString().slice(11, 16)
  }
}

/** The platform wallet: one shared date range, five focused views. Only the open view fetches anything. */
export function WalletTab() {
  const { tz, ready } = useTimeZone()
  const [view, setView] = useState<ViewId>('overview')
  const [range, setRange] = useState<RangeState>(() => defaultFilters().range)
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  // First loads of a new key only (data === undefined): ignores the 60/90 s background polls, so the bar means "your change is loading".
  const applying = useIsFetching({ queryKey: ['wallet'], predicate: (q) => q.state.data === undefined && q.queryKey[1] !== 'approvals' && q.queryKey[1] !== 'me' }) > 0
  // Any wallet request at all, including quiet background refreshes: only drives the small "Updated" spinner.
  const fetching = useIsFetching({ queryKey: ['wallet'] }) > 0


  // The newest successful fetch among the wallet queries (recomputed whenever `fetching` flips, which re-renders this component).
  const lastUpdate = Math.max(0, ...queryClient.getQueryCache().findAll({ queryKey: ['wallet'] }).map((q) => q.state.dataUpdatedAt))
  const updatedAt = lastUpdate > 0 ? new Date(lastUpdate) : null

  const refresh = async () => {
    setRefreshing(true)
    try {
      await queryClient.invalidateQueries({ queryKey: ['wallet'] })
    } finally {
      setRefreshing(false)
    }
  }

  // The viewer's time zone decides where a "day" starts, so nothing is requested until it is known.
  if (!ready) return <Shimmer className="h-64" />

  const showFilter = view === 'overview' || view === 'statement' || view === 'governance'

  return (
    // The dashboard shell sets white-space: nowrap on an ancestor; text here must wrap instead of running off a card.
    <div className="min-w-0 !space-y-3 whitespace-normal sm:!space-y-6 [&_.bg-card]:!m-0 [&_section.bg-card]:!p-0 [&_section>header_h3]:!text-sm">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="!text-xl font-semibold">Wallet</h2>
          <p className="text-sm text-muted-foreground">Joules on the platform: how many exist, where they are, and how they move.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {updatedAt ? `Updated ${hhmm(updatedAt, tz)}` : ''}
          </span>
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="inline-flex h-10 sm:h-9 items-center gap-2 rounded-md border bg-[hsl(var(--card))] px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
          >
            {refreshing || fetching ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" aria-hidden />}
            Refresh
          </button>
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
        {showFilter && <WalletFilterBar range={range} onChange={setRange} tz={tz} busy={applying} />}

        {view === 'overview' && <WalletOverviewView range={range} tz={tz} onOpenChecks={() => setView('integrity')} />}
        {view === 'statement' && <WalletStatementView range={range} tz={tz} />}
        {view === 'governance' && <WalletGovernanceView range={range} tz={tz} />}
        {view === 'integrity' && <WalletIntegrityView />}
        {view === 'people' && <WalletPeopleView tz={tz} />}
      </div>
    </div>
  )
}
