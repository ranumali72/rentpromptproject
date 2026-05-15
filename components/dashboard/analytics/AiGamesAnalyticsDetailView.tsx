'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Box, Flame, UserRound, Users, Search, Calendar, Download, Gamepad2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import TopHeader from "@/components/ui/topheader"
import { cn } from "@/lib/utils"
import { useAuth } from '@/app/context/AuthContext'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const CLOUDFLARE_URL = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

interface PlayerRow {
  id: string
  name: string
  profileImage?: string | null
  isGuest: boolean
  totalGamesPlayed: number
  totalCoins: number
  weeklyCoins: number
  currentStreak: number
  rank: string
}

function toNumber(value: unknown): number {
  return typeof value === 'number' ? value : Number(value || 0)
}

function normalizePlayer(raw: any, isGuestMode: boolean): PlayerRow {
  return {
    id: String(raw?.userId || raw?.id || raw?.token || ''),
    name: raw?.username || raw?.name || (isGuestMode ? `Guest ${String(raw?.token || '').slice(0, 6)}` : 'Unknown'),
    profileImage: typeof raw?.profileImage === 'string' && raw.profileImage.startsWith('http') ? raw.profileImage : null,
    isGuest: raw?.isGuest ?? isGuestMode,
    totalGamesPlayed: toNumber(raw?.totalGamesPlayed ?? raw?.playsUsed ?? 0),
    totalCoins: toNumber(raw?.totalJoulsEarned ?? raw?.joulsEarned ?? raw?.totalCoins ?? 0),
    weeklyCoins: toNumber(raw?.weeklyCoins ?? 0),
    currentStreak: toNumber(raw?.currentStreak ?? 0),
    rank: raw?.rank || '—',
  }
}

function extractRows(payload: any, mode: 'guests' | 'logged-in' | 'game-stats'): PlayerRow[] {
  if (mode === 'game-stats') {
    const guests = Array.isArray(payload?.guests?.docs) ? payload.guests.docs.map((r: any) => normalizePlayer(r, true)) : []
    const loggedIn = Array.isArray(payload?.loggedIn?.docs) ? payload.loggedIn.docs.map((r: any) => normalizePlayer(r, false)) : []
    return [...guests, ...loggedIn].sort((a, b) => b.totalCoins - a.totalCoins)
  }
  const candidate = mode === 'guests' ? payload?.guests : payload?.loggedIn
  const docs = Array.isArray(candidate?.docs) ? candidate.docs : []
  return docs.map((r) => normalizePlayer(r, mode === 'guests'))
}

/** Cartoon SVG avatar for guest users */
const GuestAvatar = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center flex-shrink-0">
    <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="11" r="5" fill="white" opacity="0.9"/>
      <ellipse cx="16" cy="24" rx="8" ry="5" fill="white" opacity="0.9"/>
      <circle cx="14" cy="10" r="1" fill="#6366f1"/>
      <circle cx="18" cy="10" r="1" fill="#6366f1"/>
      <path d="M13.5 13 Q16 15 18.5 13" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" fill="none"/>
    </svg>
  </div>
)

const getImageUrl = (url: string | null | undefined) => {
  if (!url) return null
  if (url.startsWith('http')) return url
  return `${BACKEND_URL}${url}`
}

export const AiGamesAnalyticsDetailView = ({ viewId }: { viewId: string }) => {
  const router = useRouter()
  const { user } = useAuth()
  const [rows, setRows] = useState<PlayerRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [dateRange, setDateRange] = useState('30d')
  
  const mode: 'guests' | 'logged-in' | 'game-stats' =
    viewId === 'logged-in' ? 'logged-in' : viewId === 'game-stats' ? 'game-stats' : 'guests'

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        setIsLoading(true)
        const userTypeParam = mode === 'guests' ? '&userType=guest' : mode === 'logged-in' ? '&userType=logged-in' : ''
        const res = await fetch(`${BACKEND_URL}/api/game/admin-analytics?page=1&limit=200${userTypeParam}&range=${dateRange}`, {
          credentials: 'include',
        })
        const data = res.ok ? await res.json() : {}
        if (cancelled) return
        setRows(extractRows(data, mode))
      } catch {
        if (!cancelled) setRows([])
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [mode, dateRange])

  const filteredRows = useMemo(() => {
    if (!searchTerm) return rows
    return rows.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()))
  }, [rows, searchTerm])

  const title = mode === 'guests' ? 'Guest Players' : mode === 'game-stats' ? 'Game Stats' : 'Logged-in Players'
  const Icon = mode === 'guests' ? UserRound : mode === 'game-stats' ? Gamepad2 : Users

  const handleExport = () => {
    const headers = ['Name', 'Games Played', 'Streak', 'Weekly Won', 'Total Won', 'Rank']
    const csvData = filteredRows.map(r => [
        r.name,
        r.totalGamesPlayed,
        r.currentStreak,
        r.weeklyCoins,
        r.totalCoins,
        r.rank
    ])
    const csvContent = [headers, ...csvData].map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `ai_games_${mode}_analytics.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleTabChange = (val: string) => {
    router.push(`/dashboard/analytics/admin/ai-games/${val}`)
  }

  if (isLoading) {
    return (
      <div className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
                <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                <div className="h-8 w-64 bg-muted rounded animate-pulse" />
            </div>
            <div className="flex gap-3">
                <div className="h-10 w-32 bg-muted rounded animate-pulse" />
                <div className="h-10 w-32 bg-muted rounded animate-pulse" />
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-32 rounded-xl border bg-card p-6 space-y-4">
                    <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                    <div className="h-8 w-32 bg-muted rounded animate-pulse" />
                </div>
            ))}
        </div>

        <div className="rounded-xl border bg-card overflow-hidden">
            <div className="p-4 border-b flex justify-between">
                <div className="h-8 w-48 bg-muted rounded animate-pulse" />
                <div className="h-8 w-24 bg-muted rounded animate-pulse" />
            </div>
            <div className="p-4 space-y-4">
                {[1,2,3,4,5,6,7,8].map(i => (
                    <div key={i} className="flex items-center justify-between py-3 border-b last:border-0">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
                            <div className="space-y-2">
                                <div className="h-4 w-40 bg-muted rounded animate-pulse" />
                                <div className="h-3 w-24 bg-muted rounded animate-pulse" />
                            </div>
                        </div>
                        <div className="h-4 w-20 bg-muted rounded animate-pulse" />
                    </div>
                ))}
            </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/5 dark:bg-background">
      <TopHeader user={user} title="AI Games Analytics Report" />

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        <div className="flex flex-row items-center justify-between gap-4 px-3 md:px-0">
          <Link href="/dashboard/analytics?tab=admin" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Admin Dashboard
          </Link>
        </div>

        <div className="space-y-6 px-3 md:px-0 overflow-x-hidden">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
                <div className="w-full md:w-[300px]">
                    <Select value={viewId} onValueChange={handleTabChange}>
                        <SelectTrigger className="h-12 bg-card text-base font-medium border border-border/50 ring-0 focus:ring-0 focus:ring-offset-0 outline-none">
                            <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="game-stats">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-md bg-yellow-500/10">
                                        <Gamepad2 className="w-4 h-4 text-yellow-500" />
                                    </div>
                                    Game Stats
                                </div>
                            </SelectItem>
                            <SelectItem value="logged-in">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-md bg-blue-500/10">
                                        <Users className="w-4 h-4 text-blue-500" />
                                    </div>
                                    Logged-in Players
                                </div>
                            </SelectItem>
                            <SelectItem value="guests">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded-md bg-purple-500/10">
                                        <UserRound className="w-4 h-4 text-purple-500" />
                                    </div>
                                    Guest Players
                                </div>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-row gap-3 items-center">
                    <div className="flex-1 md:flex-none md:w-[180px]">
                        <Select value={dateRange} onValueChange={setDateRange}>
                            <SelectTrigger className="h-12 bg-card text-base font-medium border border-border/50 ring-0 focus:ring-0 focus:ring-offset-0 outline-none">
                                <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                                <SelectValue placeholder="Date Range" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">Last 7 Days</SelectItem>
                                <SelectItem value="30d">Last 30 Days</SelectItem>
                                <SelectItem value="90d">Last 90 Days</SelectItem>
                                <SelectItem value="all">All Time</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button 
                        variant="outline" 
                        onClick={handleExport}
                        className="h-12 px-5 bg-card border-border/50 font-medium"
                    >
                        <Download className="w-4 h-4 mr-2" /> Export CSV
                    </Button>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1">
                        <h3 className="text-lg font-semibold">{title} Performance</h3>
                        <p className="text-sm text-muted-foreground">Detailed player rankings, streaks and earnings.</p>
                    </div>
                    <div className="relative w-full sm:w-60">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search records..." 
                            className="pl-9 h-9 text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead className="w-[300px]">Player</TableHead>
                                <TableHead className="text-center">Games Played</TableHead>
                                <TableHead className="text-center">Streak</TableHead>
                                <TableHead className="text-center">Weekly Won</TableHead>
                                <TableHead className="text-center">Total Won</TableHead>
                                <TableHead className="text-center">Rank</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-muted animate-pulse" /><div className="w-32 h-4 bg-muted animate-pulse" /></div></TableCell>
                                        <TableCell><div className="w-12 h-4 bg-muted animate-pulse mx-auto" /></TableCell>
                                        <TableCell><div className="w-12 h-4 bg-muted animate-pulse mx-auto" /></TableCell>
                                        <TableCell><div className="w-12 h-4 bg-muted animate-pulse mx-auto" /></TableCell>
                                        <TableCell><div className="w-12 h-4 bg-muted animate-pulse mx-auto" /></TableCell>
                                        <TableCell><div className="w-12 h-4 bg-muted animate-pulse mx-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredRows.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-64 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <Search className="w-8 h-8 opacity-20" />
                                            <p className="font-medium">No players found</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredRows.map((row, idx) => (
                                    <tr key={row.id || idx} className="hover:bg-muted/30 transition-colors border-b last:border-0">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <span className="text-muted-foreground/50 w-6 text-xs font-mono">#{idx + 1}</span>
                                                {row.isGuest ? (
                                                    <GuestAvatar />
                                                ) : row.profileImage ? (
                                                    <img
                                                        src={getImageUrl(row.profileImage) || ''}
                                                        alt={row.name}
                                                        className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border"
                                                    />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary ring-1 ring-primary/30">
                                                        {row.name.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                  <span className="font-semibold text-secondary-foreground truncate max-w-[180px]" title={row.name}>{row.name}</span>
                                                  {mode === 'game-stats' && row.isGuest && (
                                                    <span className="flex-shrink-0 text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/20 font-semibold uppercase">Guest</span>
                                                  )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center font-medium">{row.totalGamesPlayed.toLocaleString()}</td>
                                        <td className="px-4 py-3 text-center">
                                            {row.currentStreak > 0 ? (
                                                <span className="inline-flex items-center gap-1 text-orange-500 font-bold bg-orange-500/5 px-2 py-0.5 rounded-full">
                                                    <Flame className="w-3.5 h-3.5" />
                                                    {row.currentStreak}d
                                                </span>
                                            ) : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <div className="flex items-center justify-center gap-1 font-medium">
                                                {row.weeklyCoins.toLocaleString()}
                                                <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5" alt="coins" />
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center font-bold">
                                            <div className="flex items-center justify-center gap-1 text-green-600">
                                                {row.totalCoins.toLocaleString()}
                                                <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5" alt="coins" />
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center capitalize">
                                            <span className="px-2 py-1 rounded-md bg-muted/50 text-muted-foreground text-[10px] font-bold">
                                                {row.rank}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div className="text-xs text-muted-foreground text-center">
                    Showing {filteredRows.length} items
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}


