'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Trophy, Users, ArrowRight, Gift, Zap, CheckCircle2, Clock,
  XCircle, TrendingUp, ShieldAlert, Award, Target, Bot,
  FileCheck, AlertCircle, CreditCard,
} from 'lucide-react'
import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import Image from 'next/image'

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || ''
const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

// ── Shared helpers ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    approved: 'bg-status-success/15 text-status-success border-status-success/25',
    completed: 'bg-primary/15 text-primary border-primary/25',
    pending: 'bg-status-warning/15 text-status-warning border-status-warning/25',
    denied: 'bg-status-danger/15 text-status-danger border-status-danger/25',
    expired: 'bg-muted text-muted-foreground border-border',
    accepted: 'bg-status-success/15 text-status-success border-status-success/25',
    rejected: 'bg-status-danger/15 text-status-danger border-status-danger/25',
  }
  const label: Record<string, string> = {
    approved: 'Live',
    completed: 'Completed',
    pending: 'Pending',
    denied: 'Denied',
    expired: 'Expired',
    accepted: 'Accepted',
    rejected: 'Rejected',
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
  statusBreakdown: { pending: number; approved: number; completed: number; denied: number; expired: number }
  totalBurned: number
  pendingRewards: number
  distributedRewards: number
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
    estimatedPrice: number; applicantCount: number; rewardReleased: boolean; createdAt: string
  }[]
  aiSessionsUsed: number
  publishedViaAgent: number
  sessionCredits: { free: number; purchased: number }
  pendingEscalations: number
}

export const BountyPerformanceTable = ({ userId }: { userId?: string }) => {
  const [stats, setStats] = useState<CreatorStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    fetch(`${API}/api/bounties/stats`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => { if (d.success) setStats(d.data) })
      .catch(() => null)
      .finally(() => setLoading(false))
  }, [userId])

  if (loading) return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )

  if (!stats) return (
    <div className="p-10 text-center text-muted-foreground text-sm flex flex-col items-center gap-2">
      <Gift className="w-8 h-8 opacity-20" />
      No bounty data found.
    </div>
  )

  const { statusBreakdown: sb, applicants: ap, submissions: sub } = stats

  return (
    <div className="space-y-6">
      {/* Row 1: Key metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard icon={Gift} label="Bounties Created" value={stats.bountiesCreated} color="text-primary" bg="bg-primary/10" />
        <StatCard icon={CheckCircle2} label="Completed" value={sb.completed} color="text-status-success" bg="bg-status-success/10" />
        <StatCard icon={Target} label="Live" value={sb.approved} color="text-primary" bg="bg-primary/10" />
        <StatCard icon={Zap} label="Total Burned" value={stats.totalBurned} color="text-status-warning" bg="bg-status-warning/10" joule />
        <StatCard icon={Award} label="Distributed" value={stats.distributedRewards} color="text-status-success" bg="bg-status-success/10" joule sub={`${stats.distributedRewards > 0 ? Math.round((stats.distributedRewards / (stats.totalBurned || 1)) * 100) : 0}% of burns`} />
        <StatCard icon={Clock} label="Pending Rewards" value={stats.pendingRewards} color="text-status-warning" bg="bg-status-warning/10" joule />
      </div>

      {/* Row 2: As hunter + AI */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Trophy} label="Bounties Won" value={stats.totalWins} color="text-primary" bg="bg-primary/10" />
        <StatCard icon={Zap} label="Joules Earned" value={stats.totalEarned} color="text-status-success" bg="bg-status-success/10" joule />
        <StatCard icon={Bot} label="AI Sessions" value={stats.aiSessionsUsed} color="text-primary" bg="bg-primary/10" sub={`${stats.sessionCredits.free} free · ${stats.sessionCredits.purchased} bought`} />
        <StatCard icon={CheckCircle2} label="Published via AI" value={stats.publishedViaAgent} color="text-status-success" bg="bg-status-success/10" />
      </div>

      {/* Row 3: Applicant + submission analytics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
            <Users className="w-4 h-4 text-primary" /> Applicant Analytics
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Total', value: ap.total, color: 'text-foreground' },
              { label: 'Approved', value: ap.approved, color: 'text-status-success' },
              { label: 'Rejected', value: ap.rejected, color: 'text-status-danger' },
              { label: 'Pending', value: ap.pending, color: 'text-status-warning' },
              { label: 'Approval Rate', value: `${ap.approvalRate}%`, color: 'text-primary' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className={`font-semibold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
            <FileCheck className="w-4 h-4 text-primary" /> Submission Analytics
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Total', value: sub.total, color: 'text-foreground' },
              { label: 'Accepted', value: sub.accepted, color: 'text-status-success' },
              { label: 'Rejected', value: sub.rejected, color: 'text-status-danger' },
              { label: 'Pending', value: sub.pending, color: 'text-status-warning' },
              { label: 'Pending Escalations', value: stats.pendingEscalations, color: 'text-status-warning' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className={`font-semibold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Winners table */}
      {stats.winners.length > 0 && (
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
      {stats.topBounties.length > 0 && (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-muted/40 px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Top Performing Bounties
            </h3>
            <Link href="/dashboard/bounty" className="text-xs text-primary hover:underline flex items-center gap-1">
              All Bounties <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left align-middle">
              <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
                <tr>
                  <th className="p-3 font-medium">Title</th>
                  <th className="p-3 font-medium text-center">Applicants</th>
                  <th className="p-3 font-medium text-right">Reward</th>
                  <th className="p-3 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.topBounties.map((b) => (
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
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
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
