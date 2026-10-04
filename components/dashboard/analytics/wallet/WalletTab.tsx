'use client'

import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2, RefreshCw } from 'lucide-react'
import { defaultFilters, type RangeState } from '@/lib/wallet/filters'
import { WalletFilterBar } from './WalletFilterBar'
import { WalletGovernanceView } from './WalletGovernanceView'
import { WalletIntegrityView } from './WalletIntegrityView'
import { WalletOverviewView } from './WalletOverviewView'
import { WalletPeopleView } from './WalletPeopleView'
import { WalletStatementView } from './WalletStatementView'
import { Segmented, Shimmer, useTimeZone } from './ui'

const VIEWS = [
  { id: 'overview', label: 'Overview' },
  { id: 'statement', label: 'Statement' },
  { id: 'governance', label: 'Mints & security' },
  { id: 'integrity', label: 'Integrity' },
  { id: 'people', label: 'People' },
] as const

type ViewId = (typeof VIEWS)[number]['id']

/** The platform wallet: one shared date range, five focused views. Only the open view fetches anything. */
export function WalletTab() {
  const { tz, ready } = useTimeZone()
  const [view, setView] = useState<ViewId>('overview')
  const [range, setRange] = useState<RangeState>(() => defaultFilters().range)
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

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

  return (
    // The dashboard shell sets white-space: nowrap on an ancestor; text here must wrap instead of running off a card.
    <div className="min-w-0 space-y-5 whitespace-normal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Wallet view" value={view} options={VIEWS} onChange={(v) => setView(v as ViewId)} />
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="inline-flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-sm font-medium hover:bg-muted disabled:opacity-60"
        >
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" aria-hidden />}
          Refresh wallet
        </button>
      </div>

      {view !== 'integrity' && view !== 'people' && <WalletFilterBar range={range} onChange={setRange} tz={tz} />}

      {view === 'overview' && <WalletOverviewView range={range} tz={tz} />}
      {view === 'statement' && <WalletStatementView range={range} tz={tz} />}
      {view === 'governance' && <WalletGovernanceView range={range} tz={tz} />}
      {view === 'integrity' && <WalletIntegrityView />}
      {view === 'people' && <WalletPeopleView tz={tz} />}
    </div>
  )
}
