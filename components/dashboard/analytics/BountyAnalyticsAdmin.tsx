'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Bot, Box, CheckCircle2, Gift, Target, Trophy, UserRound, Users, Zap,
  AlertTriangle, Clock, XCircle, ExternalLink, Calendar, Star, TrendingUp,
  Wallet,
} from 'lucide-react'
import Link from 'next/link'
import { useAnalyticsFilter, useWindowParams, windowText } from '@/app/hooks/use-analytics'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

const JouleIcon = () => (
  <img src={`${CF}/coin-png.webp`} className="w-3.5 h-3.5 flex-shrink-0" alt="J" />
)

// ── Status badge ─────────────────────────────────────────────────────────────

// Keyed on the corrected `effectiveStatus` (see computeEffectiveBountyState on the backend),
// not the possibly-stale raw `status` — closed_no_hire needs its own label so an admin can
// tell "refund-halted / never hired" apart from an ordinary date-expired listing.
const EFFECTIVE_STATUS_STYLES: Record<string, string> = {
  open:            'bg-status-success/15 text-status-success border-status-success/25',
  in_progress:     'bg-status-success/15 text-status-success border-status-success/25',
  completed:       'bg-primary/15 text-primary border-primary/25',
  in_review:       'bg-status-warning/15 text-status-warning border-status-warning/25',
  rejected:        'bg-status-danger/15 text-status-danger border-status-danger/25',
  closed_no_hire:  'bg-muted text-muted-foreground border-border',
  suspended:       'bg-status-warning/15 text-status-warning border-status-warning/25',
}
const EFFECTIVE_STATUS_LABELS: Record<string, string> = {
  open: 'Live', in_progress: 'Live', completed: 'Completed', in_review: 'Pending',
  rejected: 'Denied', closed_no_hire: 'Closed (no hire)', suspended: 'Suspended',
}

function StatusBadge({ status, effectiveStatus }: { status: string; effectiveStatus?: string }) {
  const key = effectiveStatus || status
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${EFFECTIVE_STATUS_STYLES[key] ?? EFFECTIVE_STATUS_STYLES.closed_no_hire}`}>
      {EFFECTIVE_STATUS_LABELS[key] ?? (status.charAt(0).toUpperCase() + status.slice(1))}
    </span>
  )
}


function fmt(date: string | null, tz?: string): string {
  if (!date) return '—'
  try { return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: tz }) }
  catch { return '—' }
}

// ── Main component ────────────────────────────────────────────────────────────

export const BountyAnalyticsAdmin = () => {
  const filter = useAnalyticsFilter()
  const w = useWindowParams()
  const windowKey = JSON.stringify(w)
  const windowQuery = new URLSearchParams(w as Record<string, string>).toString()
  const [activeTab, setActiveTab] = useState<'guests' | 'logged-in'>('guests')
  const [guestRows, setGuestRows]   = useState<any[]>([])
  const [loggedRows, setLoggedRows] = useState<any[]>([])
  const [summary, setSummary]       = useState<any>(null)
  const [listings, setListings]     = useState<any>({ docs: [], totalDocs: 0, totalPages: 1, page: 1 })
  const [topHunters, setTopHunters] = useState<any[]>([])
  const [topCommissionPayers, setTopCommissionPayers] = useState<any[]>([])
  const [isLoading, setIsLoading]   = useState(true)

  const load = useCallback(async (isCancelled: () => boolean) => {
    try {
      setIsLoading(true)
      const res = await fetch(
        `${BACKEND_URL}/api/bounties/admin-analytics?page=1&limit=5&${windowQuery}&listingsPage=1&listingsLimit=5`,
        { credentials: 'include' }
      )
      const data = res.ok ? await res.json() : {}
      if (isCancelled()) return // a newer window/request superseded this one
      setGuestRows(Array.isArray(data?.guests?.docs) ? data.guests.docs : [])
      setLoggedRows(Array.isArray(data?.loggedIn?.docs) ? data.loggedIn.docs : [])
      setSummary(data?.summary ?? null)
      setListings(data?.bountyListings ?? { docs: [], totalDocs: 0, totalPages: 1, page: 1 })
      setTopHunters(Array.isArray(data?.topHunters) ? data.topHunters : [])
      setTopCommissionPayers(Array.isArray(data?.topCommissionPayers) ? data.topCommissionPayers : [])
    } catch {
      if (isCancelled()) return
      setGuestRows([]); setLoggedRows([])
    } finally {
      if (!isCancelled()) setIsLoading(false)
    }
  }, [windowKey])

  useEffect(() => { let cancelled = false; load(() => cancelled); return () => { cancelled = true } }, [windowKey])

  const agentCardData = useMemo(() => {
    const g = summary?.guests
    const l = summary?.loggedIn
    if (activeTab === 'guests') {
      return [
        { icon: UserRound,    label: 'Unique Guests',  value: g?.uniqueGuests ?? 0 },
        { icon: Bot,          label: 'Bot Sessions',   value: g?.totalSessions ?? 0 },
        { icon: Target,       label: 'Conversion %',  value: `${g?.conversionRate ?? 0}%` },
      ]
    }
    return [
      { icon: Users,        label: 'Unique Users',   value: l?.uniqueUsers ?? 0 },
      { icon: Bot,          label: 'Bot Sessions',   value: l?.totalSessions ?? 0 },
      { icon: CheckCircle2, label: 'Publish Rate',   value: `${l?.publishRate ?? 0}%` },
    ]
  }, [activeTab, summary])

  const platform = summary?.platform
  const ratios   = summary?.ratios

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-4 animate-in fade-in duration-500">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-muted animate-pulse" />
                <div className="h-3 w-16 bg-muted rounded animate-pulse" />
              </div>
              <div className="h-7 w-24 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="border-b px-5 py-4 flex items-center justify-between">
            <div className="h-4 w-32 bg-muted rounded animate-pulse" />
            <div className="h-8 w-28 bg-muted rounded animate-pulse" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-12 bg-muted/40 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-500">

      {/* ── PRIMARY STATS GRID ───────────────────────────────────────────── */}
      {platform && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {([
            { icon: Gift,         label: 'Total Bounties',     value: platform.counts?.total ?? 0,     color: 'text-primary',         joule: false },
            { icon: CheckCircle2, label: 'Live (Approved)',    value: platform.counts?.approved ?? 0,  color: 'text-status-success',  joule: false },
            { icon: Trophy,       label: 'Completed',          value: platform.counts?.completed ?? 0, color: 'text-primary',         joule: false },
            { icon: Zap,          label: 'Joules Distributed', value: platform.joulesDistributed ?? 0, color: 'text-status-warning',  joule: true  },
            { icon: Wallet,       label: 'Platform Commission', value: platform.totalCommissionCollected ?? 0, color: 'text-status-success',  joule: true  },
          ] as const).map(({ icon: Icon, label, value, color, joule }) => (
            <div key={label} className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className={`w-4 h-4 ${color}`} /> {label}
              </div>
              <div className={`mt-2 text-2xl font-bold flex items-center gap-1.5 ${color}`}>
                {typeof value === 'number' ? value.toLocaleString() : value}
                {joule && <JouleIcon />}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── SECONDARY STRIP: breakdown + ratios ──────────────────────────── */}
      {platform && (
        <div className="rounded-xl border bg-card/60 divide-y sm:divide-y-0 sm:divide-x divide-border flex flex-col sm:flex-row overflow-hidden">
          {([
            { icon: Clock,         label: 'Pending Review',     value: platform.counts?.pending ?? 0,           color: 'text-status-warning' },
            { icon: XCircle,       label: 'Expired',            value: platform.counts?.expired ?? 0,           color: 'text-muted-foreground' },
            { icon: XCircle,       label: 'Denied',             value: platform.counts?.denied ?? 0,            color: 'text-status-danger' },
            { icon: TrendingUp,    label: 'Completion Rate',    value: `${ratios?.completionRate ?? 0}%`,        color: 'text-primary' },
            { icon: Star,          label: 'Happy Applicants',   value: `${ratios?.happyApplicantRate ?? 0}%`,   color: 'text-status-success' },
            { icon: AlertTriangle, label: 'Escalations',        value: platform.pendingEscalations ?? 0,        color: 'text-status-warning' },
          ] as const).map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex-1 flex items-center gap-2.5 px-4 py-3 min-w-0">
              <div className="p-1.5 rounded-lg bg-muted flex-shrink-0">
                <Icon className={`w-3 h-3 ${color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-none mb-0.5 truncate">{label}</p>
                <p className={`text-sm font-bold ${color}`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── PHASED ESCROW STATE ──────────────────────────────────────────── */}
      {platform?.phaseStats?.phasedBounties > 0 && (
        <div className="rounded-xl border bg-card/60 divide-y sm:divide-y-0 sm:divide-x divide-border flex flex-col sm:flex-row overflow-hidden">
          {([
            { label: 'Phased Bounties',   value: platform.phaseStats.phasedBounties,          joule: false, color: 'text-primary' },
            { label: 'Part-Paid',        value: platform.phaseStats.partiallyReleased,        joule: false, color: 'text-foreground' },
            { label: 'Awaiting 1st Pay', value: platform.phaseStats.awaitingFirstRelease,      joule: false, color: 'text-status-warning' },
            { label: 'Paid via Phases',  value: platform.phaseStats.joulesReleasedViaPhases,   joule: true,  color: 'text-status-success' },
            { label: 'Still Escrowed',   value: platform.phaseStats.joulesAwaitingRelease,     joule: true,  color: 'text-status-warning' },
          ] as const).map(({ label, value, joule, color }) => (
            <div key={label} className="flex-1 flex items-center gap-2.5 px-4 py-3 min-w-0">
              <div className="p-1.5 rounded-lg bg-muted flex-shrink-0">
                <Target className={`w-3 h-3 ${color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-none mb-0.5 truncate">{label}</p>
                <div className={`flex items-center gap-1 text-sm font-bold ${color}`}>
                  {Number(value).toLocaleString()}
                  {joule && <JouleIcon />}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── ESCROW & COMMISSION LEDGER (from the transaction ledger, selected window) ── */}
      {platform?.escrowFlow && (
        <div className="rounded-xl border bg-card/60 divide-y sm:divide-y-0 sm:divide-x divide-border flex flex-col sm:flex-row overflow-hidden">
          {([
            { label: 'Escrow Funded',      value: platform.escrowFlow.funded,            color: 'text-primary' },
            { label: 'Escrow Refunded',    value: platform.escrowFlow.refunded,          color: 'text-muted-foreground' },
            { label: 'Released to Hunters', value: platform.escrowFlow.released,         color: 'text-status-success' },
            { label: 'Held in Escrow Now', value: platform.escrowFlow.heldNow,           color: 'text-status-warning' },
            { label: 'Commission Charged', value: platform.commission?.charged ?? 0,     color: 'text-primary' },
            { label: 'Commission Refunded', value: platform.commission?.refunded ?? 0,   color: 'text-muted-foreground' },
            { label: 'Commission Net',     value: platform.commission?.net ?? 0,         color: 'text-status-success' },
          ] as const).map(({ label, value, color }) => (
            <div key={label} className="flex-1 flex items-center gap-2.5 px-4 py-3 min-w-0">
              <div className="p-1.5 rounded-lg bg-muted flex-shrink-0">
                <Wallet className={`w-3 h-3 ${color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-none mb-0.5 truncate">{label}</p>
                <div className={`flex items-center gap-1 text-sm font-bold ${color}`}>
                  {Number(value || 0).toLocaleString()}
                  <JouleIcon />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── SCAN CAP NOTICE ───────────────────────────────────────────────── */}
      {(platform?.escalationScanTruncated || platform?.phaseStats?.truncated || ratios?.happyApplicantRateTruncated) && (
        <div className="flex items-center gap-2 rounded-lg border border-status-warning/30 bg-status-warning/5 px-4 py-2.5 text-xs text-status-warning">
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>
            This range has more bounties than a single scan covers — escalations, phase-payout
            state, and the happy-applicant rate above reflect a partial sample, not the full total.
          </span>
        </div>
      )}

      {/* ── BOUNTY LISTINGS TABLE ────────────────────────────────────────── */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="border-b px-5 py-3 flex items-center justify-between gap-3 bg-muted/20">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold">Bounty Listings</span>
            {listings.totalDocs > 0 && (
              <span className="text-xs text-muted-foreground">({listings.totalDocs} total)</span>
            )}
          </div>
        </div>

        {listings.docs.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
            <Box className="w-8 h-8 opacity-20" />
            <p>No bounties in this date range.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full text-sm text-left align-middle">
                <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
                  <tr>
                    <th className="px-4 py-3 font-medium">Bounty</th>
                    <th className="px-4 py-3 font-medium text-center">Status</th>
                    <th className="px-4 py-3 font-medium text-center">Applicants</th>
                    <th className="px-4 py-3 font-medium text-center">Price</th>
                    <th className="px-4 py-3 font-medium text-center">Escrow Breakdown</th>
                    <th className="px-4 py-3 font-medium text-center">Deadline</th>
                    <th className="px-4 py-3 font-medium text-center">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {listings.docs.map((row: any) => (
                    <tr key={row.id} className="hover:bg-muted/30 transition-colors group">
                      {/* Title */}
                      <td className="px-4 py-3 max-w-[200px]">
                        <div className="flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            {row.slug ? (
                              <Link
                                href={`/bounties/${row.slug}`}
                                className="font-medium text-sm truncate hover:text-primary hover:underline transition-colors flex items-center gap-1 group"
                                title={row.title}
                                target="_blank"
                              >
                                <span className="truncate">{row.title}</span>
                                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-60 flex-shrink-0 transition-opacity" />
                              </Link>
                            ) : (
                              <span className="font-medium text-sm truncate block" title={row.title}>{row.title}</span>
                            )}
                            {row.agentCreated && (
                              <span className="text-[10px] text-primary flex items-center gap-0.5 mt-0.5">
                                <Bot className="w-2.5 h-2.5" /> AI Created
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={row.status} effectiveStatus={row.effectiveStatus} />
                      </td>

                      {/* Applicants */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="font-semibold text-sm">{row.applicantCount}</span>
                          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <span className="text-status-success">{row.approvedApplicants}✓</span>
                            {row.pendingApplicants > 0 && <span className="text-status-warning">{row.pendingApplicants}⏳</span>}
                            {row.rejectedApplicants > 0 && <span className="text-status-danger">{row.rejectedApplicants}✗</span>}
                          </div>
                          {row.winners > 0 && (
                            <span className="text-[10px] text-status-warning flex items-center gap-0.5">
                              <Trophy className="w-2.5 h-2.5" />{row.winners} winner{row.winners > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1 font-semibold text-status-warning">
                          {(row.price || 0).toLocaleString()}
                          <JouleIcon />
                        </div>
                      </td>

                      {/* Escrow Breakdown — per-bounty split of price into released/escrowed/pending. */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center gap-0.5 text-[10px] font-semibold">
                          {row.releasedJoules > 0 && (
                            <span className="inline-flex items-center gap-1 text-status-success">
                              <CheckCircle2 className="w-2.5 h-2.5" />{row.releasedJoules.toLocaleString()} released
                            </span>
                          )}
                          {row.escrowedJoules > 0 && (
                            <span className="inline-flex items-center gap-1 text-primary">
                              <Wallet className="w-2.5 h-2.5" />{row.escrowedJoules.toLocaleString()} escrowed
                            </span>
                          )}
                          {row.pendingJoules > 0 && (
                            <span className="inline-flex items-center gap-1 text-status-warning">
                              <Clock className="w-2.5 h-2.5" />{row.pendingJoules.toLocaleString()} awaiting funding
                            </span>
                          )}
                          {row.refundedJoules > 0 && (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              {row.refundedJoules.toLocaleString()} refunded
                            </span>
                          )}
                          {!row.releasedJoules && !row.escrowedJoules && !row.pendingJoules && !row.refundedJoules && (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </div>
                      </td>

                      {/* Completion Date */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            {fmt(row.completionDate, w.tz)}
                          </span>
                          {row.isOverdue && row.effectiveStatus !== 'completed' && (
                            <span className="text-[10px] text-status-danger">Overdue</span>
                          )}
                        </div>
                      </td>

                      {/* Created */}
                      <td className="px-4 py-3 text-center text-xs text-muted-foreground">
                        {fmt(row.createdAt, w.tz)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer: See Full List */}
            {listings.totalDocs > 5 && (
              <div className="border-t bg-muted/20 px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Showing 5 of {listings.totalDocs} bounties
                </span>
                <Link
                  href={`/dashboard/analytics/admin/view/bounties?${windowQuery}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  See Full List →
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── TOP COMMISSION PAYERS ────────────────────────────────────────── */}
      {topCommissionPayers.length > 0 && (
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="border-b px-5 py-3 flex items-center gap-2 bg-muted/20">
            <Wallet className="w-4 h-4 text-status-success" />
            <span className="text-sm font-semibold">Top Commission Payers</span>
            <span className="text-xs text-muted-foreground">— platform commission paid by creator, {windowText(filter)}</span>
          </div>
          <div className="overflow-x-auto scrollbar-hide">
            <table className="w-full text-sm text-left align-middle">
              <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
                <tr>
                  <th className="px-4 py-3 font-medium w-8">#</th>
                  <th className="px-4 py-3 font-medium">Creator</th>
                  <th className="px-4 py-3 font-medium text-center">Commission Paid</th>
                  <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">Current Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topCommissionPayers.map((row: any, i: number) => (
                  <tr key={row.id || i} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {row.profileImage
                          ? <img src={row.profileImage} alt={row.user_name} className="w-7 h-7 rounded-full object-cover ring-1 ring-border" />
                          : <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary ring-1 ring-primary/30">
                              {(row.user_name || 'U').charAt(0).toUpperCase()}
                            </div>
                        }
                        <span className="font-medium truncate max-w-[160px]">{row.user_name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1 font-bold text-status-success">
                        {(row.commissionPaid || 0).toLocaleString()}
                        <JouleIcon />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                        {(row.currentBalance || 0).toLocaleString()} <JouleIcon />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── BOUNTY AGENT BOT SESSIONS ─────────────────────────────────────── */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="bg-muted/30 border-b px-5 py-3 flex items-center gap-2">
          <Bot className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bounty Agent Sessions</span>
        </div>
        <Tabs value={activeTab} onValueChange={v => setActiveTab(v as 'guests' | 'logged-in')} className="w-full">
          <div className="border-b px-5 pt-4">
            <TabsList className="bg-transparent p-0 h-auto gap-6 rounded-none">
              <TabsTrigger
                value="guests"
                className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-3"
              >
                <UserRound className="w-4 h-4" /> Guest Users
              </TabsTrigger>
              <TabsTrigger
                value="logged-in"
                className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-3"
              >
                <Users className="w-4 h-4" /> Logged-in Users
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Agent session summary mini-cards */}
          <div className="grid gap-3 sm:grid-cols-3 p-4 border-b bg-muted/10">
            {agentCardData.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-lg border bg-card p-3 flex items-center gap-3">
                <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-none mb-0.5">{label}</p>
                  <p className="text-sm font-bold">{typeof value === 'number' ? value.toLocaleString() : value}</p>
                </div>
              </div>
            ))}
          </div>

          <TabsContent value="guests" className="mt-0">
            <GuestSessionsTable rows={guestRows} />
            <div className="border-t bg-muted/20 p-2 text-center">
              <Link href="/dashboard/analytics/admin/view/bounties" className="text-xs font-medium text-muted-foreground hover:text-primary hover:underline">
                See Full List →
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="logged-in" className="mt-0">
            <LoggedInSessionsTable rows={loggedRows} />
            <div className="border-t bg-muted/20 p-2 text-center">
              <Link href="/dashboard/analytics/admin/view/bounties" className="text-xs font-medium text-muted-foreground hover:text-primary hover:underline">
                See Full List →
              </Link>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

// ── Guest sessions table ──────────────────────────────────────────────────────

const GuestSessionsTable = ({ rows }: { rows: any[] }) => {
  if (!rows.length) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
        <Box className="w-8 h-8 opacity-20" />
        <p>No guest bounty bot sessions yet.</p>
      </div>
    )
  }
  return (
    <div className="overflow-x-auto scrollbar-hide">
      <table className="w-full text-sm text-left align-middle">
        <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Guest ID</th>
            <th className="px-4 py-3 font-medium text-center">Token Usage</th>
            <th className="px-4 py-3 font-medium text-center">Phase</th>
            <th className="px-4 py-3 font-medium text-center">Status</th>
            <th className="px-4 py-3 font-medium text-center">Messages</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.slice(0, 5).map(row => (
            <tr key={row.id} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center flex-shrink-0">
                    <UserRound className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-medium text-xs truncate max-w-[120px]" title={row.guestLabel}>
                    {row.guestLabel}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-center">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-20 bg-muted rounded-full h-1.5">
                    <div className="bg-primary h-1.5 rounded-full" style={{ width: `${row.tokenPct ?? 0}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground">{row.tokenPct ?? 0}%</span>
                </div>
              </td>
              <td className="px-4 py-3 text-center text-xs capitalize text-muted-foreground">
                {(row.conversationPhase ?? '—').replace(/_/g, ' ').toLowerCase()}
              </td>
              <td className="px-4 py-3 text-center">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  row.status === 'migrated'  ? 'bg-status-success/15 text-status-success border-status-success/25' :
                  row.status === 'exhausted' ? 'bg-status-warning/15 text-status-warning border-status-warning/25' :
                  'bg-muted text-muted-foreground border-border'
                }`}>
                  {row.status}
                </span>
              </td>
              <td className="px-4 py-3 text-center font-medium">{row.messagesExchanged ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Logged-in sessions table ──────────────────────────────────────────────────

const LoggedInSessionsTable = ({ rows }: { rows: any[] }) => {
  if (!rows.length) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
        <Box className="w-8 h-8 opacity-20" />
        <p>No logged-in bounty bot sessions yet.</p>
      </div>
    )
  }
  return (
    <div className="overflow-x-auto scrollbar-hide">
      <table className="w-full text-sm text-left align-middle">
        <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium text-center">Sessions</th>
            <th className="px-4 py-3 font-medium text-center">Published</th>
            <th className="px-4 py-3 font-medium text-center">Saved</th>
            <th className="px-4 py-3 font-medium text-center">Abandoned</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.slice(0, 5).map(row => (
            <tr key={row.id} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  {row.profileImage ? (
                    <img src={row.profileImage} alt={row.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
                      {(row.name ?? '?').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="font-medium truncate max-w-[120px]" title={row.name}>
                    {row.name ?? 'Unknown'}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-center font-medium">{row.totalSessions ?? 0}</td>
              <td className="px-4 py-3 text-center font-medium text-status-success">{row.publishedSessions ?? 0}</td>
              <td className="px-4 py-3 text-center text-muted-foreground">{row.savedSessions ?? 0}</td>
              <td className="px-4 py-3 text-center text-status-warning">{row.abandonedSessions ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
