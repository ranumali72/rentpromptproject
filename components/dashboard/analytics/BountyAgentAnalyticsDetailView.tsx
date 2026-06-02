'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, UserRound, Users, Trophy, Search, Calendar, Download, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import TopHeader from '@/components/ui/topheader'
import { useAuth } from '@/app/context/AuthContext'

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || ''
const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

type ViewId = 'guests' | 'logged-in' | 'hunters'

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

function UserAvatar({ row }: { row: any }) {
  if (row.isGuest) return <GuestAvatar />
  const src = row.profileImage
  if (src) return <img src={src} alt={row.name || 'User'} className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
  return (
    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary ring-1 ring-primary/30">
      {(row.name || row.guestLabel || 'U').charAt(0).toUpperCase()}
    </div>
  )
}

// ── Guest table ────────────────────────────────────────────────────────────────

function GuestDataTable({ rows, search }: { rows: any[]; search: string }) {
  const filtered = useMemo(() =>
    search ? rows.filter((r) => (r.guestLabel || '').toLowerCase().includes(search.toLowerCase())) : rows
  , [rows, search])

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/50 hover:bg-muted/50">
          <TableHead className="w-8">#</TableHead>
          <TableHead>Session</TableHead>
          <TableHead className="text-center">Messages</TableHead>
          <TableHead className="text-center">Phase</TableHead>
          <TableHead className="text-center">Token %</TableHead>
          <TableHead className="text-center">Status</TableHead>
          <TableHead className="text-center hidden sm:table-cell">Last Active</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filtered.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="h-40 text-center text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <Search className="w-6 h-6 opacity-20" />
                No guest sessions found.
              </div>
            </TableCell>
          </TableRow>
        ) : (
          filtered.map((r, i) => (
            <TableRow key={r.id || i} className="hover:bg-muted/30 transition-colors">
              <TableCell className="text-muted-foreground text-xs font-mono">{i + 1}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <GuestAvatar />
                  <span className="text-xs font-mono text-muted-foreground">{r.guestLabel}</span>
                </div>
              </TableCell>
              <TableCell className="text-center font-medium">{r.messagesExchanged || 0}</TableCell>
              <TableCell className="text-center text-xs text-muted-foreground">{r.conversationPhase || '—'}</TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1.5">
                  <div className="w-14 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, r.tokenPct || 0)}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground">{r.tokenPct || 0}%</span>
                </div>
              </TableCell>
              <TableCell className="text-center">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  r.status === 'migrated' ? 'bg-status-success/15 text-status-success border-status-success/25'
                  : r.status === 'exhausted' ? 'bg-status-warning/15 text-status-warning border-status-warning/25'
                  : 'bg-muted text-muted-foreground border-border'
                }`}>
                  {r.status}
                </span>
              </TableCell>
              <TableCell className="text-center text-xs text-muted-foreground hidden sm:table-cell">
                {r.lastActive ? new Date(r.lastActive).toLocaleDateString() : '—'}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}

// ── Logged-in table ────────────────────────────────────────────────────────────

function LoggedInDataTable({ rows, search }: { rows: any[]; search: string }) {
  const filtered = useMemo(() =>
    search ? rows.filter((r) => (r.name || '').toLowerCase().includes(search.toLowerCase())) : rows
  , [rows, search])

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/50 hover:bg-muted/50">
          <TableHead className="w-8">#</TableHead>
          <TableHead>User</TableHead>
          <TableHead className="text-center">Sessions</TableHead>
          <TableHead className="text-center">Published</TableHead>
          <TableHead className="text-center hidden sm:table-cell">Saved</TableHead>
          <TableHead className="text-center hidden md:table-cell">Abandoned</TableHead>
          <TableHead className="text-center hidden md:table-cell">Tokens</TableHead>
          <TableHead className="text-center">Bought</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filtered.length === 0 ? (
          <TableRow>
            <TableCell colSpan={8} className="h-40 text-center text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <Search className="w-6 h-6 opacity-20" />
                No users found.
              </div>
            </TableCell>
          </TableRow>
        ) : (
          filtered.map((r, i) => (
            <TableRow key={r.id || i} className="hover:bg-muted/30 transition-colors">
              <TableCell className="text-muted-foreground text-xs font-mono">{i + 1}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <UserAvatar row={r} />
                  <span className="font-medium truncate max-w-[140px]">{r.name}</span>
                </div>
              </TableCell>
              <TableCell className="text-center font-semibold">{r.totalSessions}</TableCell>
              <TableCell className="text-center text-status-success font-semibold">{r.publishedSessions}</TableCell>
              <TableCell className="text-center hidden sm:table-cell">{r.savedSessions}</TableCell>
              <TableCell className="text-center hidden md:table-cell text-status-warning">{r.abandonedSessions}</TableCell>
              <TableCell className="text-center text-xs text-muted-foreground hidden md:table-cell">
                {(r.tokensUsed || 0).toLocaleString()}
              </TableCell>
              <TableCell className="text-center">
                <span className="font-semibold text-primary">{r.sessionsBought}</span>
                <span className="text-muted-foreground text-xs"> + {r.freeRemaining}f</span>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}

// ── Hunters table ─────────────────────────────────────────────────────────────

function HuntersDataTable({ rows, search }: { rows: any[]; search: string }) {
  const filtered = useMemo(() =>
    search ? rows.filter((r) => (r.user_name || r.name || '').toLowerCase().includes(search.toLowerCase())) : rows
  , [rows, search])

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/50 hover:bg-muted/50">
          <TableHead className="w-8">#</TableHead>
          <TableHead>Hunter</TableHead>
          <TableHead className="text-center">Joules Earned</TableHead>
          <TableHead className="text-center hidden sm:table-cell">Current Balance</TableHead>
          <TableHead className="text-center hidden md:table-cell">Hunt Balance</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filtered.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="h-40 text-center text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <Trophy className="w-6 h-6 opacity-20" />
                No hunters found.
              </div>
            </TableCell>
          </TableRow>
        ) : (
          filtered.map((r, i) => {
            const name = r.user_name || r.name || 'Unknown'
            const src = r.profileImage
            return (
              <TableRow key={r.id || i} className="hover:bg-muted/30 transition-colors">
                <TableCell className="text-muted-foreground text-xs font-mono">{i + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    {src
                      ? <img src={src} alt={name} className="w-8 h-8 rounded-full object-cover ring-1 ring-border" />
                      : <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary ring-1 ring-primary/30">
                          {name.charAt(0).toUpperCase()}
                        </div>
                    }
                    <span className="font-medium truncate max-w-[140px]">{name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-1 font-bold text-status-success">
                    {(r.joulesTotalEarned || 0).toLocaleString()}
                    <JouleIcon />
                  </div>
                </TableCell>
                <TableCell className="text-center hidden sm:table-cell">
                  <div className="flex items-center justify-center gap-1 text-sm">
                    {(r.currentBalance || 0).toLocaleString()} <JouleIcon />
                  </div>
                </TableCell>
                <TableCell className="text-center hidden md:table-cell">
                  <div className="flex items-center justify-center gap-1 text-sm">
                    {(r.bountyHuntBalance || 0).toLocaleString()} <JouleIcon />
                  </div>
                </TableCell>
              </TableRow>
            )
          })
        )}
      </TableBody>
    </Table>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────

export const BountyAgentAnalyticsDetailView = ({ viewId }: { viewId: string }) => {
  const router = useRouter()
  const { user } = useAuth()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dateRange, setDateRange] = useState('30d')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 50

  const mode = viewId as ViewId

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setPage(1)

    const userTypeParam = mode === 'guests' ? '&userType=guest' : mode === 'logged-in' ? '&userType=logged-in' : ''
    const suspiciousParam = mode === 'hunters' ? '' : ''
    const url = `${API}/api/bounties/admin-analytics?page=1&limit=200${userTypeParam}&range=${dateRange}${suspiciousParam}`

    fetch(url, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : {})
      .then((d) => { if (!cancelled) { setData(d); setLoading(false) } })
      .catch(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [mode, dateRange])

  const allRows: any[] = useMemo(() => {
    if (!data) return []
    if (mode === 'guests') return data.guests?.docs ?? []
    if (mode === 'logged-in') return data.loggedIn?.docs ?? []
    return data.topHunters ?? []
  }, [data, mode])

  const totalPages = Math.max(1, Math.ceil(allRows.length / PAGE_SIZE))
  const pageRows = allRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleExport = () => {
    const exportUrl = `${API}/api/bounties/export?type=${mode === 'hunters' ? 'hunters' : mode === 'logged-in' ? 'sessions' : 'bounties'}&range=${dateRange}`
    const a = document.createElement('a')
    a.href = exportUrl
    a.setAttribute('download', '')
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const VIEW_OPTIONS: { value: ViewId; label: string; Icon: React.ElementType }[] = [
    { value: 'guests', label: 'Guest Sessions', Icon: UserRound },
    { value: 'logged-in', label: 'Logged-in Users', Icon: Users },
    { value: 'hunters', label: 'Top Hunters', Icon: Trophy },
  ]

  const currentView = VIEW_OPTIONS.find((v) => v.value === mode)

  const LoadingSkeleton = () => (
    <div className="p-6 space-y-4 animate-pulse">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-muted" />
          <div className="flex-1 h-4 bg-muted rounded" />
          <div className="w-16 h-4 bg-muted rounded" />
          <div className="w-16 h-4 bg-muted rounded" />
        </div>
      ))}
    </div>
  )

  return (
    <div className="min-h-screen bg-muted/5 dark:bg-background">
      <TopHeader user={user} title="Bounty Agent Analytics" />

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        {/* Back */}
        <Link
          href="/dashboard/analytics?tab=admin"
          className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Admin Dashboard
        </Link>

        {/* Controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="w-full md:w-[260px]">
            <Select value={viewId} onValueChange={(v) => router.push(`/dashboard/analytics/admin/bounty/${v}`)}>
              <SelectTrigger className="h-11 bg-card border-border/50 font-medium">
                <SelectValue placeholder="Select View" />
              </SelectTrigger>
              <SelectContent>
                {VIEW_OPTIONS.map(({ value, label, Icon }) => (
                  <SelectItem key={value} value={value}>
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      {label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-[160px]">
              <Select value={dateRange} onValueChange={(v) => { setDateRange(v); setPage(1) }}>
                <SelectTrigger className="h-11 bg-card border-border/50 font-medium">
                  <Calendar className="w-4 h-4 mr-1 text-muted-foreground" />
                  <SelectValue placeholder="Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={handleExport} className="h-11 bg-card border-border/50 font-medium">
              <Download className="w-4 h-4 mr-1.5" /> Export CSV
            </Button>
          </div>
        </div>

        {/* Title + search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              {currentView && <currentView.Icon className="w-5 h-5 text-primary" />}
              {currentView?.label} Analytics
            </h2>
            <p className="text-sm text-muted-foreground">
              {allRows.length.toLocaleString()} records
            </p>
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              className="pl-9 h-9 text-sm"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
          {loading ? (
            <LoadingSkeleton />
          ) : mode === 'guests' ? (
            <GuestDataTable rows={pageRows} search={search} />
          ) : mode === 'logged-in' ? (
            <LoggedInDataTable rows={pageRows} search={search} />
          ) : (
            <HuntersDataTable rows={pageRows} search={search} />
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
