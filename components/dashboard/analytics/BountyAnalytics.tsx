'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Trophy, Users, ArrowRight, Gift, Zap, CheckCircle2, Clock,
  XCircle, TrendingUp, ShieldAlert, Award, Target, Bot,
  FileCheck, AlertCircle, CreditCard, Box, ArrowUpDown
} from 'lucide-react'
import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import Image from 'next/image'
import { addDays, browserTz, dateTimeInTz, dayInTz } from '@/app/hooks/use-analytics'
import { downloadCsv, toCsv, type CsvValue } from '@/lib/csv'

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || ''
const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

// ── Shared helpers ────────────────────────────────────────────────────────────

// `status` may be either the legacy raw vocabulary (approved/pending/denied/expired) or the
// corrected lifecycle vocabulary (open/in_progress/in_review/rejected/closed_no_hire) — both
// call sites below now send the latter via `effectiveStatus` when available, but this map
// still covers both so a stale caller never falls through to a wrong "Expired" default.
function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    approved: 'bg-status-success/15 text-status-success border-status-success/25',
    open: 'bg-status-success/15 text-status-success border-status-success/25',
    in_progress: 'bg-status-warning/15 text-status-warning border-status-warning/25',
    completed: 'bg-primary/15 text-primary border-primary/25',
    pending: 'bg-status-warning/15 text-status-warning border-status-warning/25',
    in_review: 'bg-status-warning/15 text-status-warning border-status-warning/25',
    denied: 'bg-status-danger/15 text-status-danger border-status-danger/25',
    rejected: 'bg-status-danger/15 text-status-danger border-status-danger/25',
    expired: 'bg-muted text-muted-foreground border-border',
    closed_no_hire: 'bg-muted text-muted-foreground border-border',
    suspended: 'bg-status-warning/15 text-status-warning border-status-warning/25',
    accepted: 'bg-status-success/15 text-status-success border-status-success/25',
  }
  const label: Record<string, string> = {
    approved: 'Live',
    open: 'Live',
    in_progress: 'In Progress',
    completed: 'Completed',
    pending: 'Pending',
    in_review: 'Pending',
    denied: 'Denied',
    rejected: 'Denied',
    expired: 'Expired',
    closed_no_hire: 'Expired',
    suspended: 'Suspended',
    accepted: 'Accepted',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cls[status] ?? cls.expired}`}>
      {label[status] ?? (status.charAt(0).toUpperCase() + status.slice(1))}
    </span>
  )
}

const JouleIcon = () => (
  <img src={`${CF}/coin-png.webp`} className="w-3.5 h-3.5 flex-shrink-0" alt="J" />
)

function StatCard({ icon: Icon, label, value, sub, color = 'text-foreground', bg = 'bg-muted', joule = false }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string
  color?: string; bg?: string; joule?: boolean
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <div className={`p-1.5 rounded-lg ${bg}`}>
          <Icon className={`w-3.5 h-3.5 ${color}`} />
        </div>
      </div>
      <div className={`flex items-center gap-1.5 text-xl font-bold ${color}`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
        {joule && <JouleIcon />}
      </div>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

// ── Creator: their own bounty performance ─────────────────────────────────────

interface CreatorStats {
  bountiesCreated: number
  completedOwned: number
  statusBreakdown: { pending: number; approved: number; completed: number; denied: number; expired: number; suspended: number }
  totalBurned: number
  pendingRewards: number
  distributedRewards: number
  phaseSummary?: {
    phasedBounties: number
    fullyReleased: number
    partiallyReleased: number
    awaitingFirstRelease: number
    remainingToPay: number
  }
  phaseProgress?: {
    bountyId: string; bountyTitle: string; bountySlug: string; bountyStatus: string
    totalPhases: number; releasedPhases: number; releasedAmount: number
    nextPhaseNumber: number | null; nextPhaseAmount: number | null; remainingAmount: number
    halted: boolean
  }[]
  totalWins: number
  totalEarned: number
  applicants: { total: number; approved: number; rejected: number; pending: number; approvalRate: number }
  submissions: { total: number; accepted: number; rejected: number; pending: number }
  winners: {
    bountyId: string; bountyTitle: string; bountySlug: string
    userId: string; user_name: string; userProfileImage: string | null; userEmail: string
    rewardJoules: number; rewardReleasedAt: string | null; rewardReleasedBy: string | null
    rewardReleased: boolean; applicantStatus: string; submissionsCount: number
  }[]
  topBounties: {
    id: string; title: string; slug: string; status: string
    estimatedPrice: number; applicantCount: number; rewardReleased: boolean; createdAt: string; agentCreated?: boolean
  }[]
  allBounties: {
    id: string; title: string; slug: string; status: string
    estimatedPrice: number; applicantCount: number; rewardReleased: boolean; createdAt: string; agentCreated?: boolean
  }[]
  aiSessionsUsed: number
  publishedViaAgent: number
  sessionCredits: { free: number; purchased: number }
  pendingEscalations: number
}

export const BountyPerformanceTable = ({
  userId, isDetailView, dateRange = 'all', tz: tzProp, from, to, onExportReady,
}: {
  userId?: string; isDetailView?: boolean; dateRange?: string
  /** Zone the window's calendar days are cut in (defaults to the browser's). */
  tz?: string
  /** Inclusive YYYY-MM-DD bounds, for dateRange === 'custom'. */
  from?: string
  to?: string
  onExportReady?: (exportFn: (() => void) | null) => void
}) => {
  const tz = tzProp || browserTz()
  const [stats, setStats] = useState<CreatorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const itemsPerPage = 10

  // ── Column sort ──────────────────────────────────────────────────────────────
  type BountySortKey = 'applicantCount' | 'estimatedPrice' | 'agentCreated' | 'status'
  const [sortConfig, setSortConfig] = useState<{ key: BountySortKey; dir: 'asc' | 'desc' } | null>(null)

  const handleSort = (key: BountySortKey) => {
    setSortConfig(prev => prev?.key === key ? { key, dir: prev.dir === 'desc' ? 'asc' : 'desc' } : { key, dir: 'desc' })
    setPage(1)
  }

  // Filter bounties by createdAt with the same window as the rest of the dashboard: N whole calendar days INCLUDING
  // today in `tz` (not a rolling N x 24h), or the inclusive custom from..to days.
  const filterByDate = useMemo(() => (bounties: any[]) => {
    if (!dateRange || dateRange === 'all') return bounties
    let firstDay: string | null = null
    let lastDay: string | null = null
    if (dateRange === 'custom') {
      if (!from || !to) return bounties
      firstDay = from
      lastDay = to
    } else {
      const days = parseInt(dateRange.replace('d', ''), 10)
      if (isNaN(days)) return bounties
      firstDay = addDays(dayInTz(new Date(), tz), -(days - 1))
    }
    return bounties.filter((b) => {
      if (!b?.createdAt) return false
      const day = dayInTz(b.createdAt, tz)
      return day >= firstDay! && (!lastDay || day <= lastDay)
    })
  }, [dateRange, tz, from, to])

  useEffect(() => {
    if (!userId) return
    // Same window as the list below: the totals cover bounties created / rewards won in the selected period.
    const qs = new URLSearchParams({ range: dateRange || 'all', tz: tz || 'Asia/Kolkata', ...(dateRange === 'custom' && from && to ? { from, to } : {}) })
    setLoading(true)
    fetch(`${API}/api/bounties/stats?${qs.toString()}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => { if (d.success) setStats(d.data) })
      .catch(() => null)
      .finally(() => setLoading(false))
  }, [userId, dateRange, tz, from, to])

  // ── All hooks must be called before any early return (React rules of hooks) ──

  // Component-level filtered list — safe to compute with null stats
  const filteredAllBounties = useMemo(
    () => filterByDate(stats?.allBounties || []),
    [filterByDate, stats?.allBounties],
  )

  // The overview's top list follows the same window as the rest of the dashboard: the window's bounties ranked by
  // applicants (stats.topBounties is an ALL-TIME top 5, so filtering it by date would drop this window's real leaders).
  const windowedTop = useMemo(
    () => [...filteredAllBounties].sort((a: any, b: any) => (b.applicantCount ?? 0) - (a.applicantCount ?? 0)).slice(0, 5),
    [filteredAllBounties],
  )

  const STATUS_SORT_ORDER: Record<string, number> = { approved: 1, completed: 2, pending: 3, expired: 4, denied: 5 }

  const sortedBounties = useMemo(() => {
    if (!sortConfig) return filteredAllBounties
    return [...filteredAllBounties].sort((a, b) => {
      const mul = sortConfig.dir === 'desc' ? -1 : 1
      switch (sortConfig.key) {
        case 'applicantCount':  return mul * ((a.applicantCount ?? 0) - (b.applicantCount ?? 0))
        case 'estimatedPrice':  return mul * ((a.estimatedPrice ?? 0) - (b.estimatedPrice ?? 0))
        case 'agentCreated':    return mul * ((a.agentCreated ? 1 : 0) - (b.agentCreated ? 1 : 0))
        case 'status':          return mul * ((STATUS_SORT_ORDER[a.status] ?? 9) - (STATUS_SORT_ORDER[b.status] ?? 9))
        default:                return 0
      }
    })
  }, [filteredAllBounties, sortConfig])

  // Export function — signals parent via onExportReady callback
  const handleExportBounties = useMemo(() => async () => {
    // Formula-injection-guarded CSV; dates in the window's zone; window + zone in the filename.
    const headers = ['Title', 'Applicants', 'Reward (Joules)', 'Created via', 'Status', `Created At (${tz})`]
    const rows: CsvValue[][] = filteredAllBounties.map((b: any) => [
      b.title || '',
      b.applicantCount ?? 0,
      b.estimatedPrice ?? 0,
      b.agentCreated ? 'AI' : 'Manual',
      b.status,
      b.createdAt ? dateTimeInTz(b.createdAt, tz) : '',
    ])
    const windowTag = dateRange === 'custom' && from && to ? `${from}_to_${to}` : dateRange || 'all'
    downloadCsv(`my-bounties_${windowTag}_${tz.replace(/\//g, '-')}_${dayInTz(new Date(), tz)}.csv`, toCsv(headers, rows))
  }, [filteredAllBounties, tz, dateRange, from, to])

  useEffect(() => {
    if (isDetailView && onExportReady) {
        if (filteredAllBounties.length > 0) {
            onExportReady(handleExportBounties)
        } else {
            onExportReady(null)
        }
    }
  }, [isDetailView, onExportReady, handleExportBounties, filteredAllBounties.length])

  if (loading) return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Financial strip skeleton */}
      <div className="rounded-xl border border-border bg-card/60 flex flex-col sm:flex-row overflow-hidden">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="flex-1 flex items-center gap-3 px-4 py-3 border-b sm:border-b-0 sm:border-r border-border last:border-0">
            <Skeleton className="w-7 h-7 rounded-lg flex-shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-2.5 w-20 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
            </div>
          </div>
        ))}
      </div>
      {/* Table skeleton */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="bg-muted/40 px-4 py-3 border-b border-border"><Skeleton className="h-4 w-40 rounded" /></div>
        <div className="divide-y divide-border">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              <Skeleton className="h-4 w-4 rounded flex-shrink-0" />
              <Skeleton className="h-3.5 flex-1 rounded" />
              <Skeleton className="h-3.5 w-12 rounded" />
              <Skeleton className="h-3.5 w-16 rounded" />
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      {/* Second table skeleton */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="bg-muted/40 px-4 py-3 border-b border-border"><Skeleton className="h-4 w-32 rounded" /></div>
        <div className="divide-y divide-border">
          {[1,2,3].map(i => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />
              <Skeleton className="h-3.5 flex-1 rounded" />
              <Skeleton className="h-3.5 w-16 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const hasNoData = !stats || (
    (stats.bountiesCreated || 0) === 0 &&
    (stats.totalWins || 0) === 0 &&
    (stats.totalEarned || 0) === 0 &&
    (stats.totalBurned || 0) === 0 &&
    (!stats.allBounties || stats.allBounties.length === 0)
  )

  if (hasNoData) return (
    <div className="rounded-xl border overflow-hidden px-3 md:px-0">
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
        <Box className="w-8 h-8 opacity-20" />
        <p>No data available for this category yet.</p>
      </div>
    </div>
  )

  const { statusBreakdown: sb } = stats

  return (
    <div className="space-y-6">
      {/* Compact Joules & AI strip — financial metrics that live here, not in Inventory */}
      <div className="rounded-xl border border-border bg-card/60 divide-y sm:divide-y-0 sm:divide-x divide-border flex flex-col sm:flex-row overflow-hidden">
        {[
          { icon: Zap,         label: 'Spent on bounties', value: stats.totalBurned,     joule: true,  color: 'text-status-warning' },
          { icon: Award,       label: 'Paid to winners', value: stats.distributedRewards, joule: true,  color: 'text-status-success' },
          { icon: Clock,       label: 'In escrow now',   value: stats.pendingRewards,     joule: true,  color: 'text-status-warning' },
          { icon: Trophy,      label: 'Won as hunter',   value: stats.totalEarned,        joule: true,  color: 'text-status-success' },
          { icon: Bot,         label: 'AI Sessions',     value: stats.aiSessionsUsed,     joule: false, color: 'text-primary' },
        ].map(({ icon: Icon, label, value, joule, color }) => (
          <div key={label} className="flex-1 flex items-center gap-3 px-4 py-3">
            <div className={`p-1.5 rounded-lg bg-muted flex-shrink-0`}>
              <Icon className={`w-3.5 h-3.5 ${color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-none mb-0.5">{label}</p>
              <div className={`flex items-center gap-1 text-sm font-bold ${color}`}>
                {typeof value === 'number' ? value.toLocaleString() : value}
                {joule && <JouleIcon />}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Phase payout progress — only for bounties actually split into phases */}
      {stats.phaseProgress && stats.phaseProgress.length > 0 && (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-muted/40 px-4 py-3 border-b border-border flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" /> Milestone Payout Progress
            </h3>
            {stats.phaseSummary && stats.phaseSummary.remainingToPay > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-warning">
                {stats.phaseSummary.remainingToPay.toLocaleString()}
                <JouleIcon /> still to pay
              </span>
            )}
          </div>
          <div className="divide-y divide-border">
            {stats.phaseProgress.map((p) => (
              <div key={p.bountyId} className="px-4 py-3 flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/bounties/${p.bountySlug}`}
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors truncate block"
                  >
                    {p.bountyTitle}
                  </Link>
                  <p className={`text-xs mt-0.5 ${p.halted ? 'text-status-danger' : 'text-muted-foreground'}`}>
                    {p.releasedPhases} of {p.totalPhases} milestones paid
                    {p.halted
                      ? ` · halted at Milestone ${p.nextPhaseNumber} (refunded) — no later milestone will be funded`
                      : p.nextPhaseNumber
                        ? ` · next: Milestone ${p.nextPhaseNumber} (${Number(p.nextPhaseAmount || 0).toLocaleString()} J)`
                        : ' · all milestones paid'}
                  </p>
                </div>
                {/* Progress bar */}
                <div className="w-full sm:w-28 flex-shrink-0">
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-status-success rounded-full transition-all"
                      style={{
                        width: `${p.totalPhases > 0 ? (p.releasedPhases / p.totalPhases) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-1 text-sm font-bold text-status-success justify-end">
                    {p.releasedAmount.toLocaleString()}
                    <JouleIcon />
                  </div>
                  {p.remainingAmount > 0 && (
                    <p className="text-[10px] text-muted-foreground tabular-nums">
                      {p.remainingAmount.toLocaleString()} left
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Winners table */}
      {stats.winners && stats.winners.length > 0 && (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-muted/40 px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Trophy className="w-4 h-4 text-primary" /> Winner Details
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left align-middle">
              <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
                <tr>
                  <th className="p-3 font-medium">Bounty</th>
                  <th className="p-3 font-medium">Winner</th>
                  <th className="p-3 font-medium text-right">Reward</th>
                  <th className="p-3 font-medium text-center">Released</th>
                  <th className="p-3 font-medium text-center hidden md:table-cell">By</th>
                  <th className="p-3 font-medium text-center hidden lg:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.winners.map((w) => (
                  <tr key={`${w.bountyId}-${w.userId}`} className="hover:bg-muted/20 transition-colors">
                    <td className="p-3 max-w-[140px]">
                      <Link href={`/bounties/${w.bountySlug}`} className="truncate block hover:text-primary transition-colors text-xs font-medium" title={w.bountyTitle}>
                        {w.bountyTitle}
                      </Link>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {w.userProfileImage
                          ? <Image src={w.userProfileImage} alt={w.user_name} width={24} height={24} className="rounded-full w-6 h-6 object-cover" />
                          : <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                              {w.user_name.charAt(0).toUpperCase()}
                            </div>
                        }
                        <span className="text-xs font-medium">{w.user_name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <span className="flex items-center justify-end gap-1 font-bold text-status-success text-xs">
                        {w.rewardJoules.toLocaleString()} <JouleIcon />
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      {w.rewardReleased
                        ? <CheckCircle2 className="w-4 h-4 text-status-success mx-auto" />
                        : <Clock className="w-4 h-4 text-status-warning mx-auto" />
                      }
                    </td>
                    <td className="p-3 text-center text-xs text-muted-foreground hidden md:table-cell">
                      {w.rewardReleasedBy || '—'}
                    </td>
                    <td className="p-3 text-center text-xs text-muted-foreground hidden lg:table-cell">
                      {w.rewardReleasedAt ? new Date(w.rewardReleasedAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Top performing bounties */}
      {/* Top performing or All bounties */}
      {(isDetailView ? (sortedBounties.length > 0) : (windowedTop.length > 0)) && (() => {
        const bountiesToShow = isDetailView
          ? sortedBounties.slice((page - 1) * itemsPerPage, page * itemsPerPage)
          : windowedTop
        const totalPages = isDetailView ? Math.ceil(sortedBounties.length / itemsPerPage) : 1
        return (
          <div className="rounded-xl border border-border overflow-hidden">
            <div className="bg-muted/40 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                {isDetailView ? `All Bounties (${filteredAllBounties.length})` : 'Top Performing Bounties'}
              </h3>
              {!isDetailView && (
                <Link href="/dashboard/analytics/view/my-bounties" className="text-xs text-primary hover:underline flex items-center gap-1">
                  All Bounties <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left align-middle">
                <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
                  <tr>
                    <th className="p-3 font-medium">Title</th>
                    {(['applicantCount', 'estimatedPrice', 'agentCreated', 'status'] as BountySortKey[]).map((col) => {
                      const labels: Record<BountySortKey, string> = {
                        applicantCount: 'Applicants',
                        estimatedPrice: 'Reward',
                        agentCreated:   'Created via',
                        status:         'Status',
                      }
                      const align = col === 'estimatedPrice' ? 'right' : 'center'
                      const isActive = sortConfig?.key === col
                      return (
                        <th key={col} className={`p-3 font-medium text-${align}`}>
                          {isDetailView ? (
                            <button
                              type="button"
                              onClick={() => handleSort(col)}
                              className={`flex items-center justify-${align === 'right' ? 'end' : 'center'} gap-1 w-full no-underline outline-none hover:text-foreground transition-colors font-medium`}
                            >
                              {labels[col]}
                              <ArrowUpDown className={`w-3 h-3 flex-shrink-0 transition-colors ${isActive ? 'text-primary opacity-100' : 'opacity-30'}`} />
                            </button>
                          ) : labels[col]}
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {bountiesToShow.map((b) => (
                    <tr key={b.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-3 max-w-[160px]">
                        <div className="flex items-center gap-2">
                          <Gift className="w-3.5 h-3.5 text-primary/60 flex-shrink-0" />
                          <Link href={`/bounties/${b.slug}`} className="truncate hover:text-primary transition-colors text-xs font-medium" title={b.title}>
                            {b.title}
                          </Link>
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <span className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                          <Users className="w-3 h-3" /> {b.applicantCount}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <span className="flex items-center justify-end gap-1 font-bold text-status-success text-xs">
                          {b.estimatedPrice} <JouleIcon />
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        {b.agentCreated
                          ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-primary/10 text-primary border-primary/25"><Bot className="w-3 h-3" />AI</span>
                          : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-muted text-muted-foreground border-border">Manual</span>
                        }
                      </td>
                      <td className="p-3 text-center">
                        <StatusBadge status={b.effectiveStatus || b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {isDetailView && totalPages > 1 && (
              <div className="bg-muted/20 px-4 py-3 border-t border-border flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Showing {(page - 1) * itemsPerPage + 1}–{Math.min(page * itemsPerPage, sortedBounties.length)} of {sortedBounties.length} bounties
                </span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 rounded text-xs border border-border bg-card hover:bg-muted disabled:opacity-50 transition-colors">Previous</button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 rounded text-xs border border-border bg-card hover:bg-muted disabled:opacity-50 transition-colors">Next</button>
                </div>
              </div>
            )}
          </div>
        )
      })()}
    </div>
  )
}

// ── Admin: platform-wide bounty overview ──────────────────────────────────────

interface AdminStats {
  counts: { total: number; approved: number; completed: number; expired: number; pending: number; denied: number }
  totalJoulesDistributed: number
  totalWinners: number
  adminReleasedCount: number
  topHunters: { id: string; user_name: string; profileImage: string | null; joulesTotalEarned: number }[]
}

interface RecentBounty {
  id: string; title: string; slug: string; status: string; estimatedPrice: number; applicants: any[]
}

export const BountyAdminSection = () => {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [recent, setRecent] = useState<RecentBounty[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/bounties/stats`, { credentials: 'include' }).then((r) => r.json()).catch(() => null),
      fetch(`${API}/api/bounties/getAllBounty?limit=10&sort=-createdAt`, { credentials: 'include' }).then((r) => r.json()).catch(() => null),
    ]).then(([statsData, listData]) => {
      if (statsData?.success) setStats(statsData.data)
      if (listData?.docs) setRecent(listData.docs)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )

  const statusCards = stats
    ? [
        { label: 'Total Bounties', value: stats.counts.total, icon: Gift, color: 'text-primary', bg: 'bg-primary/10' },
        { label: 'Live', value: stats.counts.approved, icon: CheckCircle2, color: 'text-status-success', bg: 'bg-status-success/10' },
        { label: 'Completed', value: stats.counts.completed, icon: Trophy, color: 'text-primary', bg: 'bg-primary/10' },
        { label: 'Expired', value: stats.counts.expired, icon: Clock, color: 'text-status-warning', bg: 'bg-status-warning/10' },
        { label: 'Pending Review', value: stats.counts.pending, icon: Target, color: 'text-muted-foreground', bg: 'bg-muted' },
        { label: 'Joules Distributed', value: stats.totalJoulesDistributed.toLocaleString(), icon: Zap, color: 'text-status-success', bg: 'bg-status-success/10', joule: true },
        { label: 'Total Winners', value: stats.totalWinners, icon: Award, color: 'text-primary', bg: 'bg-primary/10' },
        { label: 'Admin Released', value: stats.adminReleasedCount, icon: ShieldAlert, color: 'text-status-warning', bg: 'bg-status-warning/10' },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statusCards.map((card, i) => (
          <StatCard key={i} icon={card.icon} label={card.label} value={card.value} color={card.color} bg={card.bg} joule={(card as any).joule} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent bounties */}
        <div className="lg:col-span-2 rounded-xl border border-border overflow-hidden">
          <div className="bg-muted/40 px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Gift className="w-4 h-4 text-primary" /> Recent Bounties
            </h3>
            <Link href="/bounties" className="text-xs text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left align-middle">
              <thead className="text-xs text-muted-foreground border-b border-border">
                <tr>
                  <th className="p-3 font-medium">Title</th>
                  <th className="p-3 font-medium text-right hidden sm:table-cell">Applicants</th>
                  <th className="p-3 font-medium text-right">Reward</th>
                  <th className="p-3 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.length === 0
                  ? <tr><td colSpan={4} className="p-8 text-center text-sm text-muted-foreground">No bounties found.</td></tr>
                  : recent.map((b) => (
                      <tr key={b.id} className="hover:bg-muted/20 transition-colors">
                        <td className="p-3 max-w-[160px] sm:max-w-[220px]">
                          <div className="flex items-center gap-2">
                            <Gift className="w-3.5 h-3.5 text-primary/50 flex-shrink-0" />
                            <Link href={`/bounties/${b.slug}`} className="truncate hover:text-primary transition-colors text-xs sm:text-sm font-medium" title={b.title}>
                              {b.title}
                            </Link>
                          </div>
                        </td>
                        <td className="p-3 text-right text-muted-foreground text-xs hidden sm:table-cell">
                          <span className="flex items-center justify-end gap-1">
                            <Users className="w-3 h-3" /> {b.applicants?.length || 0}
                          </span>
                        </td>
                        <td className="p-3 text-right text-xs sm:text-sm">
                          <span className="flex items-center justify-end gap-1 font-bold text-status-success">
                            {b.estimatedPrice || 0} <JouleIcon />
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          {/* getAllBounty.ts already sends the corrected lifecycle-stage
                              vocabulary as `status` for this endpoint, unlike the stats
                              endpoint's raw `status` above — no separate field needed here. */}
                          <StatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))
                }
              </tbody>
            </table>
          </div>
        </div>

        {/* Top hunters */}
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-muted/40 px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Trophy className="w-4 h-4 text-primary" /> Top Hunters
            </h3>
            <Link href="/dashboard/analytics/admin/bounty/hunters" className="text-xs text-primary hover:underline flex items-center gap-1">
              All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {!stats?.topHunters?.length
              ? <div className="p-8 text-center text-sm text-muted-foreground">No data yet.</div>
              : stats.topHunters.map((hunter, i) => (
                  <div key={hunter.id} className="flex items-center gap-3 p-3 hover:bg-muted/20 transition-colors">
                    <span className="text-xs text-muted-foreground w-4 flex-shrink-0 font-semibold">{i + 1}</span>
                    <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {hunter.profileImage
                        ? <Image src={hunter.profileImage} alt={hunter.user_name} width={28} height={28} className="w-full h-full object-cover" />
                        : <span className="text-xs font-semibold text-primary">{hunter.user_name.charAt(0).toUpperCase()}</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/users/${hunter.user_name}`} className="text-sm font-medium text-foreground hover:text-primary truncate block transition-colors">
                        {hunter.user_name}
                      </Link>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-status-success flex-shrink-0">
                      {hunter.joulesTotalEarned.toLocaleString()} <JouleIcon />
                    </div>
                  </div>
                ))
            }
          </div>
        </div>
      </div>
    </div>
  )
}
