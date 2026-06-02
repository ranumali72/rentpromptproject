'use client'

import { useEffect, useMemo, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Gift, UserRound, Users, Zap, Trophy, ArrowRight, Bot, TrendingUp,
} from 'lucide-react'
import Link from 'next/link'

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || ''
const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

// ── Shared ────────────────────────────────────────────────────────────────────

const JouleIcon = () => (
  <img src={`${CF}/coin-png.webp`} className="w-3.5 h-3.5 flex-shrink-0" alt="J" />
)

const GuestAvatar = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center flex-shrink-0">
    <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="11" r="5" fill="white" opacity="0.9" />
      <ellipse cx="16" cy="24" rx="8" ry="5" fill="white" opacity="0.9" />
      <circle cx="14" cy="10" r="1" fill="#6366f1" />
      <circle cx="18" cy="10" r="1" fill="#6366f1" />
      <path d="M13.5 13 Q16 15 18.5 13" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" fill="none" />
    </svg>
  </div>
)

function avatar(row: any) {
  if (row.isGuest) return <GuestAvatar />
  const src = row.profileImage
  if (src) return <img src={src} alt={row.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
  return (
    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary ring-1 ring-primary/30">
      {(row.name || row.guestLabel || 'G').charAt(0).toUpperCase()}
    </div>
  )
}

// ── Summary cards ─────────────────────────────────────────────────────────────

function SumCard({ icon: Icon, label, value, sub }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 flex flex-col gap-1">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      <div className="text-2xl font-bold text-foreground">{typeof value === 'number' ? value.toLocaleString() : value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────

export const BountyAgentAnalytics = ({ dateRange = 'all' }: { dateRange?: string }) => {
  const [data, setData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'guests' | 'logged-in'>('guests')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch(`${API}/api/bounties/admin-analytics?page=1&limit=5&range=${dateRange}`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : {})
      .then((d) => { if (!cancelled) { setData(d); setLoading(false) } })
      .catch(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [dateRange])

  const summary = data?.summary
  const guestRows: any[] = data?.guests?.docs ?? []
  const loggedRows: any[] = data?.loggedIn?.docs ?? []

  const cards = useMemo(() => {
    if (!summary) return []
    const g = summary.guests || {}
    const l = summary.loggedIn || {}
    const p = summary.platform || {}
    if (activeTab === 'guests') {
      return [
        { icon: UserRound, label: 'Guest Sessions', value: g.uniqueGuests || 0, sub: `${g.migratedCount || 0} converted to accounts` },
        { icon: Zap, label: 'Tokens Consumed', value: (g.totalTokensConsumed || 0).toLocaleString(), sub: `${g.exhaustedCount || 0} exhausted limit` },
        { icon: TrendingUp, label: 'Conversion Rate', value: `${g.conversionRate || 0}%`, sub: 'Guest → signed up' },
      ]
    }
    return [
      { icon: Users, label: 'Unique Users', value: l.uniqueUsers || 0, sub: `${l.totalSessions || 0} total sessions` },
      { icon: Bot, label: 'Published via Agent', value: l.publishedViaChatbot || 0, sub: `${l.publishRate || 0}% publish rate` },
      { icon: Gift, label: 'Bounties (Platform)', value: p.counts?.total || 0, sub: `${p.counts?.completed || 0} completed` },
    ]
  }, [summary, activeTab])

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-xl border bg-card" />)}
        </div>
        <div className="h-64 rounded-xl border bg-card" />
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c, i) => <SumCard key={i} {...c} />)}
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <div className="border-b border-border px-5 pt-4">
            <TabsList className="bg-transparent p-0 h-auto gap-6 rounded-none">
              <TabsTrigger
                value="guests"
                className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-3"
              >
                <UserRound className="w-4 h-4" /> Guest Sessions
              </TabsTrigger>
              <TabsTrigger
                value="logged-in"
                className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-3"
              >
                <Users className="w-4 h-4" /> Logged-in Users
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="guests" className="mt-0">
            <GuestTable rows={guestRows.slice(0, 5)} />
            <div className="border-t border-border bg-muted/20 p-2 text-center">
              <Link
                href="/dashboard/analytics/admin/bounty/guests"
                className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                See Full List <ArrowRight className="w-3 h-3 inline-block ml-0.5" />
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="logged-in" className="mt-0">
            <LoggedInTable rows={loggedRows.slice(0, 5)} />
            <div className="border-t border-border bg-muted/20 p-2 text-center">
              <Link
                href="/dashboard/analytics/admin/bounty/logged-in"
                className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                See Full List <ArrowRight className="w-3 h-3 inline-block ml-0.5" />
              </Link>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Top Hunters mini-table */}
      {(data?.topHunters?.length ?? 0) > 0 && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="bg-muted/40 px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Trophy className="w-4 h-4 text-primary" /> Top Bounty Hunters
            </h3>
            <Link href="/dashboard/analytics/admin/bounty/hunters" className="text-xs text-primary hover:underline flex items-center gap-1">
              Full List <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {(data.topHunters as any[]).slice(0, 5).map((h: any, i: number) => (
              <div key={h.id} className="flex items-center gap-3 p-3 hover:bg-muted/20 transition-colors">
                <span className="text-xs text-muted-foreground w-4 font-semibold flex-shrink-0">{i + 1}</span>
                {avatar({ ...h, name: h.user_name, profileImage: h.profileImage })}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-foreground">{h.user_name || 'Unknown'}</p>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-status-success flex-shrink-0">
                  {(h.joulesTotalEarned || 0).toLocaleString()}
                  <JouleIcon />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Guest table ───────────────────────────────────────────────────────────────

function GuestTable({ rows }: { rows: any[] }) {
  if (!rows.length) return (
    <div className="p-10 text-center text-muted-foreground text-sm flex flex-col items-center gap-2">
      <UserRound className="w-7 h-7 opacity-20" />
      No guest sessions yet.
    </div>
  )
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left align-middle">
        <thead className="bg-muted/50 text-xs text-muted-foreground uppercase">
          <tr>
            <th className="px-4 py-3 font-medium">Guest</th>
            <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">Phase</th>
            <th className="px-4 py-3 font-medium text-center">Messages</th>
            <th className="px-4 py-3 font-medium text-center">Token %</th>
            <th className="px-4 py-3 font-medium text-center">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <GuestAvatar />
                  <span className="text-xs font-mono text-muted-foreground">{r.guestLabel}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-center text-xs text-muted-foreground hidden sm:table-cell">
                {r.conversationPhase || '—'}
              </td>
              <td className="px-4 py-3 text-center font-medium">{r.messagesExchanged || 0}</td>
              <td className="px-4 py-3 text-center">
                <div className="flex items-center justify-center gap-1.5">
                  <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, r.tokenPct || 0)}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{r.tokenPct || 0}%</span>
                </div>
              </td>
              <td className="px-4 py-3 text-center">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  r.status === 'migrated'
                    ? 'bg-status-success/15 text-status-success border-status-success/25'
                    : r.status === 'exhausted'
                    ? 'bg-status-warning/15 text-status-warning border-status-warning/25'
                    : 'bg-muted text-muted-foreground border-border'
                }`}>
                  {r.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Logged-in table ───────────────────────────────────────────────────────────

function LoggedInTable({ rows }: { rows: any[] }) {
  if (!rows.length) return (
    <div className="p-10 text-center text-muted-foreground text-sm flex flex-col items-center gap-2">
      <Users className="w-7 h-7 opacity-20" />
      No logged-in sessions yet.
    </div>
  )
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left align-middle">
        <thead className="bg-muted/50 text-xs text-muted-foreground uppercase">
          <tr>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium text-center">Sessions</th>
            <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">Published</th>
            <th className="px-4 py-3 font-medium text-center hidden md:table-cell">Tokens</th>
            <th className="px-4 py-3 font-medium text-center">Credits</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  {avatar(r)}
                  <span className="font-medium truncate max-w-[120px] text-foreground">{r.name}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-center font-medium">{r.totalSessions}</td>
              <td className="px-4 py-3 text-center text-status-success font-semibold hidden sm:table-cell">
                {r.publishedSessions}
              </td>
              <td className="px-4 py-3 text-center text-xs text-muted-foreground hidden md:table-cell">
                {(r.tokensUsed || 0).toLocaleString()}
              </td>
              <td className="px-4 py-3 text-center text-xs">
                <span className="text-primary font-semibold">{r.sessionsBought}</span>
                <span className="text-muted-foreground"> / </span>
                <span>{r.freeRemaining} free</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
