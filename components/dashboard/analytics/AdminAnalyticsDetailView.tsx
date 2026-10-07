'use client'

import { useState, useEffect, useMemo, useRef, useCallback, Fragment } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Search, ArrowUpDown, Zap, FileText, Image, Users, DollarSign, TrendingUp, Cpu, Crown, Swords, GitFork, Terminal, GraduationCap, Calendar, ShoppingCart, Wallet, MessageSquare, Mail, Gamepad2, Gift, Download, Bot, Box, CheckCircle2, Trophy, AlertTriangle, Clock, XCircle, ExternalLink, Ticket, Percent, ChevronDown, ChevronRight, Cookie, ShieldCheck, ShieldX, SlidersHorizontal, Megaphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getProfileImageUrl } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from 'sonner'
import { dayInTz, fetchAllPages, useAnalyticsFilter, useAnalyticsList, useWindowParams, windowText } from '@/app/hooks/use-analytics'
import { downloadCsv, toCsv } from '@/lib/csv'
import { DateRangeControl } from './admin/DateRangeControl'
import { AdminOrdersTable } from './AdminOrdersTable'
import { AdminPayoutsTable } from './AdminPayoutsTable'
import { SearchAnalyticsTable } from './SearchAnalyticsTable'
import TopHeader from "@/components/ui/topheader"
import { ExportAnalyticsButton } from './ExportAnalyticsButton'
import { ExportOrdersButton } from './ExportOrdersButton'
import { NotifyUserModal } from './NotifyUserModal'
import { AdminReferralTable } from './AdminReferralTable'
import { AnnouncementAnalyticsView, AnnouncementExportButton } from './announcements/AnnouncementAnalyticsView'
import { EmailCampaignAnalyticsView, EmailCampaignExportButton } from './email-campaigns/EmailCampaignAnalyticsView'
import { EmailAgentAnalyticsView, EmailAgentExportButton } from './email-agent/EmailAgentAnalyticsView'
import { Flame, UserRound } from 'lucide-react'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const CLOUDFLARE_URL = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

function toNum(v: unknown): number { return typeof v === 'number' ? v : Number(v || 0) }

/** Query string for the shared window (range / from / to / tz) every admin endpoint understands. */
const winQs = (w: Record<string, string | undefined>): string =>
  new URLSearchParams(Object.entries(w).filter((e): e is [string, string] => !!e[1])).toString()

/** Filename-safe label for the window: "30d" or "2026-10-05_to_2026-10-06". */
const windowSlug = (w: { range: string; from?: string; to?: string }): string =>
  w.range === 'custom' && w.from && w.to ? `${w.from}_to_${w.to}` : w.range

function normalizeGamePlayer(raw: any, isGuest: boolean) {
  return {
    id: String(raw?.userId || raw?.id || raw?.token || ''),
    name: raw?.username || raw?.name || (isGuest ? `Guest (${String(raw?.token || '').slice(0, 8)}…)` : 'Unknown'),
    profileImage: getProfileImageUrl(raw?.profileImage),
    isGuest,
    totalGamesPlayed: toNum(raw?.totalGamesPlayed ?? raw?.playsUsed ?? 0),
    totalCoins: toNum(raw?.totalJoulsEarned ?? raw?.joulsEarned ?? raw?.totalCoins ?? 0),
    weeklyCoins: toNum(raw?.weeklyCoins ?? 0),
    currentStreak: toNum(raw?.currentStreak ?? 0),
    rank: raw?.rank || '—',
  }
}

type GamePlayerType = 'all' | 'guests' | 'logged-in'

const GAME_PLAYER_TYPE_OPTIONS: { key: GamePlayerType; label: string }[] = [
  { key: 'all', label: 'All Players' },
  { key: 'logged-in', label: 'Logged-in' },
  { key: 'guests', label: 'Guests' },
]

type GameSortKey = 'games' | 'streak' | 'weekly' | 'total' | 'rank'

// Mirrors computeRank() tiers on the backend (gameUtils.ts) — lets "Rank"
// sort by tier progression instead of alphabetically.
const GAME_RANK_ORDER: Record<string, number> = {
  beginner: 1, explorer: 2, creator: 3, artist: 4, visionary: 5, prompt_master: 6, legend: 7,
}

function GameStatsInlineView({ game, playerType, onPlayerTypeChange, onRowsChange }: {
  game: string
  playerType: GamePlayerType
  onPlayerTypeChange: (type: GamePlayerType) => void
  onRowsChange?: (rows: ReturnType<typeof normalizeGamePlayer>[]) => void
}) {
  const wq = winQs(useWindowParams())
  const [rows, setRows] = useState<ReturnType<typeof normalizeGamePlayer>[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortConfig, setSortConfig] = useState<{ key: GameSortKey; dir: 'asc' | 'desc' } | null>(null)

  const handleSort = (key: GameSortKey) => {
    setSortConfig(prev => prev?.key === key ? { key, dir: prev.dir === 'desc' ? 'asc' : 'desc' } : { key, dir: 'desc' })
  }

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    // Both lists are paginated server-side, so walk every page: the table and its CSV must hold ALL
    // players in the window, not just the first 200 of each kind.
    const load = async () => {
      const PAGE = 200
      const guests: any[] = []
      const loggedIn: any[] = []
      let pages = 1
      for (let page = 1; page <= pages && page <= 100; page++) {
        const r = await fetch(`${BACKEND_URL}/api/game/admin-analytics?page=${page}&limit=${PAGE}&${wq}&game=${game}`, { credentials: 'include' })
        if (!r.ok) throw new Error(`game stats page ${page} failed`)
        const data = await r.json()
        guests.push(...(Array.isArray(data?.guests?.docs) ? data.guests.docs : []))
        loggedIn.push(...(Array.isArray(data?.loggedIn?.docs) ? data.loggedIn.docs : []))
        pages = Math.max(data?.guests?.totalPages ?? 1, data?.loggedIn?.totalPages ?? 1)
      }
      return [...guests.map(r => normalizeGamePlayer(r, true)), ...loggedIn.map(r => normalizeGamePlayer(r, false))]
        .sort((a, b) => b.totalCoins - a.totalCoins)
    }
    load()
      .then((merged) => {
        if (cancelled) return
        setRows(merged)
        onRowsChange?.(merged)
      })
      .catch(() => { if (!cancelled) { setRows([]); onRowsChange?.([]); toast.error('Could not load game stats. Please retry.') } })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wq, game])

  const visibleRows = useMemo(() => {
    const byType = playerType === 'all' ? rows : rows.filter(r => playerType === 'guests' ? r.isGuest : !r.isGuest)
    if (!searchTerm) return byType
    const q = searchTerm.toLowerCase()
    return byType.filter(r => r.name.toLowerCase().includes(q))
  }, [rows, playerType, searchTerm])

  const sortedRows = useMemo(() => {
    if (!sortConfig) return visibleRows
    const mul = sortConfig.dir === 'desc' ? -1 : 1
    return [...visibleRows].sort((a, b) => {
      switch (sortConfig.key) {
        case 'games':  return mul * (a.totalGamesPlayed - b.totalGamesPlayed)
        case 'streak': return mul * (a.currentStreak - b.currentStreak)
        case 'weekly': return mul * (a.weeklyCoins - b.weeklyCoins)
        case 'total':  return mul * (a.totalCoins - b.totalCoins)
        case 'rank':   return mul * ((GAME_RANK_ORDER[a.rank] || 0) - (GAME_RANK_ORDER[b.rank] || 0))
        default:       return 0
      }
    })
  }, [visibleRows, sortConfig])

  const SortableHeader = ({ label, sortKey }: { label: string; sortKey: GameSortKey }) => (
    <th className="px-4 py-3 text-center">
      <button
        type="button"
        onClick={() => handleSort(sortKey)}
        className="flex items-center justify-center gap-1 w-full no-underline outline-none hover:text-foreground transition-colors font-medium"
      >
        {label}
        <ArrowUpDown className={cn("w-3 h-3 flex-shrink-0 transition-colors", sortConfig?.key === sortKey ? "text-primary opacity-100" : "opacity-30")} />
      </button>
    </th>
  )

  const filterBar = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex gap-2 px-1">
        {GAME_PLAYER_TYPE_OPTIONS.map(opt => (
          <button
            key={opt.key}
            onClick={() => onPlayerTypeChange(opt.key)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              playerType === opt.key
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {opt.label}
          </button>
        ))}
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
  )

  if (loading) {
    return (
      <div className="space-y-3">
        {filterBar}
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 text-left w-[300px]">Player</th>
                <th className="px-4 py-3 text-center">Games Played</th>
                <th className="px-4 py-3 text-center">Streak</th>
                <th className="px-4 py-3 text-center">Weekly Won</th>
                <th className="px-4 py-3 text-center">Total Won</th>
                <th className="px-4 py-3 text-center">Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex-shrink-0" />
                      <Skeleton className="h-4 w-32 bg-slate-200 dark:bg-slate-700" />
                    </div>
                  </td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-10 mx-auto bg-slate-200 dark:bg-slate-700" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-10 mx-auto bg-slate-200 dark:bg-slate-700" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-12 mx-auto bg-slate-200 dark:bg-slate-700" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-12 mx-auto bg-slate-200 dark:bg-slate-700" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-14 mx-auto bg-slate-200 dark:bg-slate-700" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (visibleRows.length === 0) {
    return (
      <div className="space-y-3">
        {filterBar}
        <div className="py-16 text-center text-muted-foreground text-sm">No game data yet</div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {filterBar}
      <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <th className="px-4 py-3 text-left w-[300px]">Player</th>
            <SortableHeader label="Games Played" sortKey="games" />
            <SortableHeader label="Streak" sortKey="streak" />
            <SortableHeader label="Weekly Won" sortKey="weekly" />
            <SortableHeader label="Total Won" sortKey="total" />
            <SortableHeader label="Rank" sortKey="rank" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sortedRows.map((row, idx) => (
            <tr key={row.id || idx} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground/50 w-6 text-xs font-mono">#{idx + 1}</span>
                  {row.isGuest ? (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center flex-shrink-0">
                      <UserRound className="w-4 h-4 text-white" />
                    </div>
                  ) : (
                    <img src={row.profileImage} alt={row.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
                  )}
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-semibold text-secondary-foreground truncate max-w-[180px]" title={row.name}>{row.name}</span>
                    {row.isGuest && <span className="flex-shrink-0 text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/20 font-semibold uppercase">Guest</span>}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-center font-medium">{row.totalGamesPlayed}</td>
              <td className="px-4 py-3 text-center">
                {row.currentStreak > 0 ? (
                  <span className="inline-flex items-center gap-1 text-orange-500 font-bold bg-orange-500/5 px-2 py-0.5 rounded-full">
                    <Flame className="w-3.5 h-3.5" />{row.currentStreak}d
                  </span>
                ) : '—'}
              </td>
              <td className="px-4 py-3 text-center">
                <div className="flex items-center justify-center gap-1 font-medium">
                  {row.weeklyCoins}
                  <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5" alt="coins" />
                </div>
              </td>
              <td className="px-4 py-3 text-center font-bold">
                <div className="flex items-center justify-center gap-1 text-green-600">
                  {row.totalCoins}
                  <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5" alt="coins" />
                </div>
              </td>
              <td className="px-4 py-3 text-center capitalize">
                <span className="px-2 py-1 rounded-md bg-muted/50 text-muted-foreground text-[10px] font-bold">{row.rank}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-xs text-muted-foreground text-center py-3">Showing {sortedRows.length} players</div>
      </div>
    </div>
  )
}

// Map view IDs to internal tab keys
const VIEW_ID_TO_TAB: Record<string, string> = {
    'top-purchasers': 'purchasers',
    'top-spenders': 'spenders',
    'top-creators': 'creators',
    'top-gamers': 'gamers',
    'game-stats': 'gamers',
    'top-assets': 'assets',
    'top-apps': 'apps',
    'top-battles': 'battles',
    'top-remixes': 'remixes',
    'community-earners': 'community_earners',
    'top-prompts': 'prompts',
    'top-courses': 'courses',
    'top-workshops': 'workshops',
    'top-blogs': 'blogs',
    'top-models': 'models',
    'top-referrers': 'referrers',
    'referral-details': 'referral_details',
    'orders': 'orders',
    'search': 'search',
    'payouts': 'payouts',
    'contact-queries': 'contact_queries',
    'bounties': 'bounties',
    'coupons': 'coupons',
    'cookie-consents': 'cookie_consents',
    'announcements': 'announcements',
    'email-campaigns': 'email_campaigns',
    'email-agent': 'email_agent',
}

type TabKey = 'purchasers' | 'spenders' | 'creators' | 'gamers' | 'assets' | 'apps' | 'battles' | 'remixes' | 'community_earners' | 'search' | 'models' | 'prompts' | 'courses' | 'workshops' | 'blogs' | 'orders' | 'payouts' | 'referrers' | 'referral_details' | 'contact_queries' | 'bounties' | 'coupons' | 'cookie_consents' | 'announcements' | 'email_campaigns' | 'email_agent'
type SortKey = 'value' | 'name' | 'views' | 'price' | 'earnings' | 'battles'

const TABS = [
    { key: 'purchasers', label: 'Top Purchasers', icon: DollarSign, color: 'text-green-600', bgColor: 'bg-green-600/10', description: 'Users who have purchased the most Joules (coins bought via payment)' },
    { key: 'spenders', label: 'Top Spenders', icon: TrendingUp, color: 'text-red-500', bgColor: 'bg-red-500/10', description: 'Users who have spent the most Joules on platform activities' },
    { key: 'creators', label: 'Top Creators', icon: Crown, color: 'text-purple-500', bgColor: 'bg-purple-500/10', description: 'Creators earning the most from sales (excluding coin purchases)' },
    { key: 'gamers', label: 'Game Stats', icon: Gamepad2, color: 'text-blue-500', bgColor: 'bg-blue-500/10', description: 'All players (guests + logged-in) ranked by Joules earned from AI games' },
    { key: 'referrers', label: 'Top Referrers', icon: Users, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10', description: 'Users earning the most from platform referrals' },
    { key: 'referral_details', label: 'Referral Details', icon: Users, color: 'text-teal-500', bgColor: 'bg-teal-500/10', description: 'All referrers, their codes, and referee names/emails' },
    { key: 'assets', label: 'Top Assets', icon: Image, color: 'text-pink-500', bgColor: 'bg-pink-500/10', description: 'Best performing digital assets ranked by sales count, views, and earnings' },
    { key: 'apps', label: 'Top Apps', icon: Cpu, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10', description: 'AI Apps ranked by number of runs (generations), views and earnings' },
    { key: 'prompts', label: 'Top Prompts', icon: Terminal, color: 'text-orange-500', bgColor: 'bg-orange-500/10', description: 'Prompts for sale ranked by purchase count and earnings' },
    { key: 'courses', label: 'Top Courses', icon: GraduationCap, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10', description: 'Educational courses ranked by sales count, views and earnings' },
    // { key: 'workshops', label: 'Top Workshops', icon: Users, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10', description: 'Live workshops ranked by enrollment count and earnings' },
    { key: 'blogs', label: 'Top Blogs', icon: FileText, color: 'text-rose-500', bgColor: 'bg-rose-500/10', description: 'Blog articles ranked by view count' },
    { key: 'battles', label: 'Top Battles', icon: Swords, color: 'text-orange-500', bgColor: 'bg-orange-500/10', description: 'Community generations ranked by votes received and battle rewards' },
    { key: 'remixes', label: 'Top Remixes', icon: GitFork, color: 'text-purple-500', bgColor: 'bg-purple-500/10', description: 'Creations with the most likes/remixes and remix rewards' },
    { key: 'community_earners', label: 'Community Earners', icon: Users, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10', description: 'Users earning the most from Battles & Remixes (community rewards)' },
    { key: 'models', label: 'Top Models', icon: Cpu, color: 'text-purple-600', bgColor: 'bg-purple-600/10', description: 'AI models ranked by usage count across overall platform' },
    { key: 'search', label: 'Top Searches', icon: Search, color: 'text-slate-500', bgColor: 'bg-slate-500/10', description: 'Most searched terms on the platform' },
    { key: 'orders', label: 'Platform Orders', icon: ShoppingCart, color: 'text-green-500', bgColor: 'bg-green-500/10', description: 'Joule purchase transactions (payment orders)' },
    { key: 'payouts', label: 'Payout Requests', icon: Wallet, color: 'text-orange-500', bgColor: 'bg-orange-500/10', description: 'View and manage user payout requests' },
    { key: 'contact_queries', label: 'Contact Inquiries', icon: MessageSquare, color: 'text-blue-500', bgColor: 'bg-blue-500/10', description: 'User inquiries from the Contact Us form' },
    { key: 'bounties', label: 'Bounties', icon: Gift, color: 'text-orange-500', bgColor: 'bg-orange-500/10', description: 'Platform-wide bounty analytics — bot sessions, hunters, creators and distribution' },
    { key: 'coupons', label: 'Coupons', icon: Ticket, color: 'text-pink-500', bgColor: 'bg-pink-500/10', description: 'Discount coupons — who used them, redemptions, total discount given, config and status' },
    { key: 'announcements', label: 'Announcements', icon: Megaphone, color: 'text-violet-500', bgColor: 'bg-violet-500/10', description: 'Site-wide top bars and pop-ups — views, unique reach, clicks, CTR, coupon copies, dismissals, audience and device split' },
    { key: 'email_campaigns', label: 'Email Campaigns', icon: Mail, color: 'text-sky-500', bgColor: 'bg-sky-500/10', description: 'Admin email campaigns: emails sent, delivered, opened, clicked, bounced and unsubscribed, per-campaign results (all emails and notifications live in System Health, Delivery)' },
    { key: 'email_agent', label: 'Email Agent', icon: Bot, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10', description: 'AI email agent: every run, tokens used and cost in rupees, proposals and the drafts they became, results of its campaigns and a health checklist' },
    { key: 'cookie_consents', label: 'Cookie Consent', icon: Cookie, color: 'text-amber-500', bgColor: 'bg-amber-500/10', description: 'Every visitor decision on the cookie banner — action, categories, page, and whether they were logged in' },
]

const AdminPerformanceList = ({ 
    data, 
    type,
    onLoadMore,
    hasMore,
    isLoading,
    isFetchingNextPage,
    sortConfig,
    onSortChange
}: { 
    data: any[], 
    type: string,
    onLoadMore?: () => void,
    hasMore?: boolean,
    isLoading?: boolean
    isFetchingNextPage?: boolean
    sortConfig: { key: SortKey; direction: 'asc' | 'desc' }
    onSortChange: (key: SortKey) => void
}) => {
    // UI State
    const [searchTerm, setSearchTerm] = useState('')
    
    // Refs
    const observerTarget = useRef<HTMLDivElement>(null)

    // Helper to get item link based on type
    const getItemLink = (item: any): string | null => {
        switch(type) {
            case 'purchasers':
            case 'spenders':
            case 'creators':
            case 'gamers':
            case 'community_earners':
            case 'referrers':
                return item.user_name ? `/users/${item.user_name}` : null
            case 'assets':
                return item.slug ? `/product/${item.slug}` : null
            case 'prompts':
            case 'apps':
                return item.slug ? `/ai-apps/${item.slug}` : null
            case 'courses':
                return item.slug ? `/ai-academy/course/${item.slug}` : null
            case 'workshops':
                return item.slug ? `/ai-academy/workshop/${item.slug}` : null
            case 'blogs':
                return item.slug ? `/blog/${item.slug}` : null
            case 'battles':
            case 'remixes':
                // Link to user profile for battles/remixes (they have 'user' field)
                return item.user ? `/users/${item.user}` : null
            default:
                return null
        }
    }


    // Infinite Scroll
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && onLoadMore) {
                    onLoadMore()
                }
            },
            { threshold: 0.1 }
        )
        if (observerTarget.current) observer.observe(observerTarget.current)
        return () => observer.disconnect()
    }, [hasMore, onLoadMore])

    const handleSort = (key: SortKey) => {
        onSortChange(key)
    }

    const filteredData = useMemo(() => {
        if (!data) return []
        return data.filter(item => {
            const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false
            return matchesSearch
        }).sort((a, b) => { // Client side sort of loaded chunks
            let aVal = a[sortConfig.key]
            let bVal = b[sortConfig.key]

            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
            }
            
            // Primary Sort
            const diff = sortConfig.direction === 'asc' ? (aVal || 0) - (bVal || 0) : (bVal || 0) - (aVal || 0)
            if (diff !== 0) return diff

            // Secondary Sorts (only applies when primary value is equal and sorting by default value/desc)
            if (sortConfig.key === 'value' && sortConfig.direction === 'desc') {
                if (type === 'battles') {
                    // Secondary: Battles Participated
                    const battleDiff = (b.battles || 0) - (a.battles || 0)
                    if (battleDiff !== 0) return battleDiff
                    // Tertiary: Earnings
                    return (b.earnings || 0) - (a.earnings || 0)
                }
                if (type === 'remixes') {
                    // Secondary: Earnings
                    return (b.earnings || 0) - (a.earnings || 0)
                }
                // Assets/Apps etc also have secondary sorts (views/earnings)
                if (['assets', 'apps', 'courses', 'workshops', 'products'].includes(type)) {
                     // Secondary: Views
                     const viewsDiff = (b.views || 0) - (a.views || 0)
                     if (viewsDiff !== 0) return viewsDiff
                     // Tertiary: Earnings
                     return (b.earnings || 0) - (a.earnings || 0)
                }
            }

            return 0
        })
    }, [data, searchTerm, sortConfig])

    const getValueLabel = () => {
        if (['purchasers', 'spenders', 'creators', 'gamers', 'community_earners', 'referrers'].includes(type)) return 'Amount'
        if (type === 'assets' || type === 'courses' || type === 'workshops' || type === 'prompts') return 'Sales' 
        if (type === 'apps') return 'Runs'
        if (type === 'models') return 'Usage'
        if (type === 'battles') return 'Votes'
        if (type === 'remixes') return 'Likes'
        if (type === 'search' || type === 'blogs') return 'Views'
        return 'Value'
    }

    // Helper to format numbers - show decimals only if they exist
    // Helper to format numbers - show decimals only if they exist
    const formatNumber = (val: number) => {
        return val.toLocaleString(undefined, { maximumFractionDigits: 1 })
    }

    // Show earnings column for content types (now including battles and remixes)
    const showEarnings = ['assets', 'apps', 'prompts', 'courses', 'workshops', 'battles', 'remixes'].includes(type)
    
    // Show battles column (total battles participated = wins + losses)
    const showBattlesColumn = type === 'battles'
    
    // Show price column for prompts
    const showPriceColumn = type === 'prompts'

    return (
        <div className="space-y-4">
            {/* Header / Filter Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1">
                    <h3 className="text-lg font-semibold capitalize">
                       {TABS.find(t => t.key === type)?.label || 'List'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                       {TABS.find(t => t.key === type)?.description}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                    {/* Search */}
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
            </div>

            {/* Table */}
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="w-[300px]">
                                <Button variant="ghost" onClick={() => handleSort('name')} className="flex items-center p-0 hover:bg-transparent font-medium group">
                                    Name 
                                    {sortConfig.key === 'name' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                </Button>
                            </TableHead>
                            {(type === 'apps' || type === 'assets' || type === 'workshops' || type === 'courses') && (
                                <TableHead className="text-right">
                                    <Button variant="ghost" onClick={() => handleSort('views')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                        Views
                                        {sortConfig.key === 'views' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                    </Button>
                                </TableHead>
                            )}
                            {showPriceColumn && (
                                <TableHead className="text-right">
                                    <Button variant="ghost" onClick={() => handleSort('price')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                        Price
                                        {sortConfig.key === 'price' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                    </Button>
                                </TableHead>
                            )}
                            <TableHead className="text-right">
                                <Button variant="ghost" onClick={() => handleSort('value')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                    {getValueLabel()}
                                    {sortConfig.key === 'value' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                </Button>
                            </TableHead>
                            {showBattlesColumn && (
                                <TableHead className="text-right">
                                    <Button variant="ghost" onClick={() => handleSort('battles')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                        Battles
                                        {sortConfig.key === 'battles' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                    </Button>
                                </TableHead>
                            )}
                            {showEarnings && (
                                <TableHead className="text-right">
                                    <Button variant="ghost" onClick={() => handleSort('earnings')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                        Earnings
                                        {sortConfig.key === 'earnings' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                    </Button>
                                </TableHead>
                            )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Skeleton className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700" />
                                            <Skeleton className="h-4 w-[200px] bg-slate-200 dark:bg-slate-700" />
                                        </div>
                                    </TableCell>
                                    {(type === 'apps' || type === 'assets' || type === 'workshops' || type === 'courses') && (
                                        <TableCell><Skeleton className="h-4 w-16 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    )}
                                    {showPriceColumn && (
                                        <TableCell><Skeleton className="h-4 w-16 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    )}
                                    <TableCell><Skeleton className="h-4 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    {showBattlesColumn && (
                                        <TableCell><Skeleton className="h-4 w-16 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    )}
                                    {showEarnings && (
                                        <TableCell><Skeleton className="h-4 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    )}
                                </TableRow>
                            ))
                        ) : (!filteredData || filteredData.length === 0) ? (
                            <TableRow>
                                <TableCell colSpan={1 + ((type === 'apps' || type === 'assets' || type === 'workshops' || type === 'courses') ? 1 : 0) + (showPriceColumn ? 1 : 0) + 1 + (showBattlesColumn ? 1 : 0) + (showEarnings ? 1 : 0)} className="h-64">
                                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground w-full">
                                        <Search className="w-8 h-8 opacity-20" />
                                        <p className="font-medium">No data available for the selected date range</p>
                                        <p className="text-sm">Try selecting a different time period or check back later.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                                {filteredData.map((item: any, idx: number) => (
                                    <TableRow key={item.id || idx}>
                                        <TableCell className="font-medium min-w-[120px] max-w-[200px] md:max-w-[300px]" title={item.name}>
                                            <div className="flex items-center gap-2 md:gap-3 overflow-hidden">
                                                <span className="text-muted-foreground/50 w-5 md:w-6 text-xs font-mono flex-shrink-0">#{idx + 1}</span>
                                                {item.thumbnail ? (
                                                    <img src={item.thumbnail} alt="" className="w-7 h-7 md:w-8 md:h-8 rounded-md object-cover flex-shrink-0" />
                                                ) : "avatar" in item ? ( // User Avatar
                                                     // If item.avatar is object with url or string url
                                                     <img src={getProfileImageUrl(item.avatar)} alt="" className="w-7 h-7 md:w-8 md:h-8 rounded-full object-cover flex-shrink-0" />
                                                ) : (
                                                    <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                                                        {item.name.substring(0,2).toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="flex flex-col min-w-0 overflow-hidden">
                                                    {(() => {
                                                        const link = getItemLink(item)
                                                        return link ? (
                                                            <Link href={link} className="truncate text-sm hover:text-primary hover:underline transition-colors">
                                                                {item.name}
                                                            </Link>
                                                        ) : (
                                                            <span className="truncate text-sm">{item.name}</span>
                                                        )
                                                    })()}
                                                </div>
                                            </div>
                                        </TableCell>
                                        {(type === 'apps' || type === 'assets' || type === 'workshops' || type === 'courses') && (
                                            <TableCell className="text-right text-muted-foreground">
                                                {(item.views || 0).toLocaleString()}
                                            </TableCell>
                                        )}
                                        {showPriceColumn && (
                                            <TableCell className="text-right text-muted-foreground">
                                                <div className="flex items-center justify-end gap-1">
                                                    {formatNumber(item.price || 0)}
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            </TableCell>
                                        )}
                                        <TableCell className="text-right font-medium">
                                            <div className="flex items-center justify-end gap-1">
                                                {getValueLabel() === 'Amount' && (
                                                   type === 'spenders' ? (
                                                       <span className="text-red-500">-{formatNumber(item.value)}</span>
                                                   ) : (
                                                       <div className="flex items-center justify-end gap-2">
                                                            {type === 'referrers' && item.referredCount > 0 && (
                                                                <span className="text-xs text-muted-foreground mr-1">
                                                                    ({item.referredCount} Refs)
                                                                </span>
                                                            )}
                                                            {item.value < 0 ? <span className="text-red-500">{formatNumber(item.value)}</span> : 
                                                            <span className="text-green-500">+{formatNumber(item.value)}</span>}
                                                       </div>
                                                   )
                                                )}
                                                {getValueLabel() === 'Runs' && (
                                                    <span>{item.value.toLocaleString()}</span>
                                                )}
                                                {getValueLabel() === 'Sales' && (
                                                    <span>{item.value.toLocaleString()}</span>
                                                )}
                                                {getValueLabel() === 'Views' && (
                                                    <span>{item.value.toLocaleString()}</span>
                                                )}
                                                {getValueLabel() === 'Votes' && (
                                                    <span>{item.value.toLocaleString()}</span>
                                                )}
                                                {getValueLabel() === 'Likes' && (
                                                    <span>{item.value.toLocaleString()}</span>
                                                )}
                                                {getValueLabel() === 'Usage' && (
                                                    <span>{item.value.toLocaleString()}</span>
                                                )}

                                                {getValueLabel() === 'Amount' && <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />}
                                            </div>
                                        </TableCell>
                                        {showBattlesColumn && (
                                            <TableCell className="text-right text-muted-foreground">
                                                {(item.battles || 0).toLocaleString()}
                                            </TableCell>
                                        )}
                                        {showEarnings && (
                                            <TableCell className="text-right font-medium">
                                                <div className="flex items-center justify-end gap-1">
                                                    <span className="text-green-500">{formatNumber(item.earnings || 0)}</span>
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                                {(hasMore || isFetchingNextPage) && (
                                    <TableRow>
                                        <TableCell colSpan={1 + ((type === 'apps' || type === 'assets') ? 1 : 0) + (showPriceColumn ? 1 : 0) + 1 + (showBattlesColumn ? 1 : 0) + (showEarnings ? 1 : 0)} className="h-12">
                                            <div ref={observerTarget} className="flex items-center justify-center gap-2 text-sm text-muted-foreground w-full">
                                                {isFetchingNextPage && <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />}
                                                {isFetchingNextPage ? 'Loading more...' : ''}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="text-xs text-muted-foreground text-center">
                Showing {filteredData.length} items
            </div>
        </div>
    )
}

// Helper
const getInitials = (name: string) => name ? name.substring(0, 2).toUpperCase() : '??'

// Helper to map generic sort keys to backend keys
// Helper to map generic sort keys to backend keys
const getBackendSortKey = (type: string, key: SortKey, direction: 'asc' | 'desc'): string | undefined => {
    let backendKey = key as string;
    
    if (key === 'value') {
       if (['courses', 'workshops', 'assets', 'prompts', 'products'].includes(type)) backendKey = 'sales'
       else if (type === 'apps') backendKey = 'runs'
       else if (type === 'models') backendKey = 'usage' 
       else if (type === 'battles') backendKey = 'votes'
       else if (type === 'remixes') backendKey = 'likes'
       else if (['blogs', 'search'].includes(type)) backendKey = 'views'
       else if (['purchasers', 'spenders', 'creators', 'gamers', 'referrers'].includes(type)) backendKey = 'amount'
       else if (type === 'community_earners') backendKey = 'amount'
    }
    
    // For sorting, if direction is desc, prepend '-'
    // Exception: some Payload sorts might use just field name for desc by default? No, usually -field.
    // My admin.ts implementation expects 'name' for asc, so '-name' for desc makes sense if implemented.
    if (direction === 'desc') {
        return `-${backendKey}`
    }
    return backendKey
}

// ── Bounty Admin Inline View ─────────────────────────────────────────────────

function useInView() {
  const [inView, setInView] = useState(false)
  const observerRef = useRef<IntersectionObserver | null>(null)

  // Callback ref: fires whenever the element mounts/unmounts — works with conditional rendering
  const ref = useCallback((node: HTMLDivElement | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect()
      observerRef.current = null
    }
    if (!node) { setInView(false); return }
    observerRef.current = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '100px' },
    )
    observerRef.current.observe(node)
  }, [])

  return { ref, inView }
}

function fmt(date: string | null, tz: string): string {
  if (!date) return '—'
  try { return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: tz }) }
  catch { return '—' }
}

// Keyed on the corrected `effectiveStatus` (see computeEffectiveBountyState on the backend),
// not the possibly-stale raw `status` — closed_no_hire needs its own label so an admin can
// tell "refund-halted / never hired" apart from an ordinary date-expired listing.
const EFFECTIVE_STATUS_STYLES: Record<string, string> = {
  open:           'bg-emerald-500/15 text-emerald-600 border-emerald-500/25',
  in_progress:    'bg-emerald-500/15 text-emerald-600 border-emerald-500/25',
  completed:      'bg-blue-500/15 text-blue-600 border-blue-500/25',
  in_review:      'bg-amber-500/15 text-amber-600 border-amber-500/25',
  rejected:       'bg-red-500/15 text-red-500 border-red-500/25',
  closed_no_hire: 'bg-muted text-muted-foreground border-border',
  suspended:      'bg-amber-500/15 text-amber-600 border-amber-500/25',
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

function BountyAdminInlineView({ subTab, setSubTab, onHasDataChange }: { subTab: any, setSubTab: any, onHasDataChange?: (hasData: boolean) => void }) {
  const win = useWindowParams()
  const wq = winQs(win)
  const { tz } = win
  // Use independent accumulated states for infinite scroll
  const [accumulatedListings, setAccumulatedListings] = useState<any[]>([])
  const [accumulatedHunters, setAccumulatedHunters] = useState<any[]>([])
  const [accumulatedGuests, setAccumulatedGuests] = useState<any[]>([])
  const [accumulatedLoggedIn, setAccumulatedLoggedIn] = useState<any[]>([])
  
  // Independent page counters for API calls
  const [page, setPage] = useState(1)                 // For guests and logged-in
  const [listingsPage, setListingsPage] = useState(1) // For bounty listings
  
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const LIMIT = 20

  const { ref: loadMoreRef, inView } = useInView()

  // Track raw response to know if there's more and for platform stats
  const [rawSummary, setRawSummary] = useState<any>(null)

  // Reset pagination and accumulated data on tab change or range change
  useEffect(() => {
    setPage(1)
    setListingsPage(1)
    setAccumulatedListings([])
    setAccumulatedHunters([])
    setAccumulatedGuests([])
    setAccumulatedLoggedIn([])
    setRawSummary(null)
  }, [wq, subTab])

  useEffect(() => {
    if (!onHasDataChange) return
    let hasData = false
    if (subTab === 'listings') hasData = accumulatedListings.length > 0
    else if (subTab === 'hunters') hasData = accumulatedHunters.length > 0
    else if (subTab === 'guests') hasData = accumulatedGuests.length > 0
    else if (subTab === 'logged-in') hasData = accumulatedLoggedIn.length > 0
    
    onHasDataChange(hasData)
  }, [subTab, accumulatedListings.length, accumulatedHunters.length, accumulatedGuests.length, accumulatedLoggedIn.length, onHasDataChange])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    
    const url = new URL(`${BACKEND_URL}/api/bounties/admin-analytics`)
    for (const [k, v] of Object.entries(win)) if (v) url.searchParams.set(k, v)
    url.searchParams.set('page', page.toString())
    url.searchParams.set('limit', LIMIT.toString())
    url.searchParams.set('listingsPage', listingsPage.toString())
    url.searchParams.set('listingsLimit', LIMIT.toString())

    // Only fetch guest/logged-in data when on those tabs
    if (subTab === 'guests') url.searchParams.set('userType', 'guest')
    else if (subTab === 'logged-in') url.searchParams.set('userType', 'logged-in')
    else url.searchParams.set('userType', 'none')

    // For page > 1 on listings tab: skip expensive global stats (already loaded on page 1)
    const isPaginatingListings = subTab === 'listings' && listingsPage > 1
    const isPaginatingBotTab   = (subTab === 'guests' || subTab === 'logged-in') && page > 1
    if (isPaginatingListings || isPaginatingBotTab) {
      url.searchParams.set('skipGlobal', '1')
    }

    fetch(url.toString(), { credentials: 'include' })
      .then(r => r.ok ? r.json() : {})
      .then((d: any) => {
        if (!cancelled) {
          // skipGlobal responses only carry bountyListings — preserve existing summary
          const isSkipGlobal = isPaginatingListings || isPaginatingBotTab
          if (!isSkipGlobal) {
            setRawSummary({
              summary: d?.summary,
              bountyListings: { totalDocs: d?.bountyListings?.totalDocs ?? 0, totalPages: d?.bountyListings?.totalPages ?? 1 },
              guests:         { totalDocs: d?.guests?.totalDocs ?? 0,         totalPages: d?.guests?.totalPages ?? 1 },
              loggedIn:       { totalDocs: d?.loggedIn?.totalDocs ?? 0,       totalPages: d?.loggedIn?.totalPages ?? 1 },
            })
          } else if (d?.bountyListings) {
            // Update only the pagination counters so hasMore stays accurate
            setRawSummary((prev: any) => prev ? {
              ...prev,
              bountyListings: { totalDocs: d.bountyListings.totalDocs ?? 0, totalPages: d.bountyListings.totalPages ?? 1 },
            } : prev)
          }

          if (d?.bountyListings?.docs) {
             setAccumulatedListings(prev => {
                // If it's a new page but returns 0 items, adjust rawSummary so it stops loading
                if (listingsPage > 1 && d.bountyListings.docs.length === 0) {
                    setRawSummary((r: any) => r ? { ...r, bountyListings: { ...r.bountyListings, totalPages: listingsPage - 1 } } : r)
                    return prev
                }
                return listingsPage === 1 ? d.bountyListings.docs : [...prev, ...d.bountyListings.docs]
             })
          }
          if (d?.topHunters) {
            setAccumulatedHunters(d.topHunters)
          }
          if (d?.guests?.docs) {
            setAccumulatedGuests(prev => page === 1 ? d.guests.docs : [...prev, ...d.guests.docs])
          }
          if (d?.loggedIn?.docs) {
            setAccumulatedLoggedIn(prev => page === 1 ? d.loggedIn.docs : [...prev, ...d.loggedIn.docs])
          }
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })
      
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, listingsPage, wq, subTab])

  // Active tab derived data
  const currentTotalPages = subTab === 'listings' ? (rawSummary?.bountyListings?.totalPages ?? 1) :
                            subTab === 'hunters' ? 1 : 
                            subTab === 'guests' ? (rawSummary?.guests?.totalPages ?? 1) : 
                            (rawSummary?.loggedIn?.totalPages ?? 1)
                            
  const currentPage = subTab === 'listings' ? listingsPage : (subTab === 'hunters' ? 1 : page)
  const hasMore = currentPage < currentTotalPages

  // Trigger infinite scroll
  useEffect(() => {
    if (inView && hasMore && !loading) {
      if (subTab === 'listings') setListingsPage(p => p + 1)
      else if (subTab === 'guests' || subTab === 'logged-in') setPage(p => p + 1)
    }
  }, [inView, hasMore, loading, subTab])

  // ── Listings column sort ─────────────────────────────────────────────────────
  type ListingSortKey = 'applicantCount' | 'price' | 'status' | 'completionDate' | 'createdAt' | 'agentCreated'
  const [listingSort, setListingSort] = useState<{ key: ListingSortKey; dir: 'asc' | 'desc' } | null>(null)

  const handleListingSort = (key: ListingSortKey) => {
    setListingSort(prev => prev?.key === key ? { key, dir: prev.dir === 'desc' ? 'asc' : 'desc' } : { key, dir: 'desc' })
  }

  const LISTING_STATUS_ORDER: Record<string, number> = { approved: 1, completed: 2, pending: 3, expired: 4, denied: 5 }

  // Filter currently loaded data based on search term
  const filterList = (list: any[], fields: string[]) => {
    if (!searchTerm) return list
    const q = searchTerm.toLowerCase()
    return list.filter(item => fields.some(f => String(item[f] || '').toLowerCase().includes(q)))
  }

  const filteredListings = filterList(accumulatedListings, ['title', 'slug', 'status'])
  const listings = useMemo(() => {
    if (!listingSort) return filteredListings
    return [...filteredListings].sort((a, b) => {
      const mul = listingSort.dir === 'desc' ? -1 : 1
      switch (listingSort.key) {
        case 'applicantCount':  return mul * ((a.applicantCount ?? 0) - (b.applicantCount ?? 0))
        case 'price':           return mul * ((a.price ?? 0) - (b.price ?? 0))
        case 'status':          return mul * ((LISTING_STATUS_ORDER[a.status] ?? 9) - (LISTING_STATUS_ORDER[b.status] ?? 9))
        case 'completionDate':  return mul * (new Date(a.completionDate || 0).getTime() - new Date(b.completionDate || 0).getTime())
        case 'createdAt':       return mul * (new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime())
        case 'agentCreated':    return mul * ((a.agentCreated ? 1 : 0) - (b.agentCreated ? 1 : 0))
        default:                return 0
      }
    })
  }, [filteredListings, listingSort])

  const topHunters = filterList(accumulatedHunters, ['user_name'])
  const guestRows = filterList(accumulatedGuests, ['guestLabel', 'status', 'conversationPhase'])
  const loggedRows = filterList(accumulatedLoggedIn, ['name'])

  const platform = rawSummary?.summary?.platform
  const ratios = rawSummary?.summary?.ratios

  const isCurrentEmpty = subTab === 'listings' ? listings.length === 0 :
                         subTab === 'hunters' ? topHunters.length === 0 :
                         subTab === 'guests' ? guestRows.length === 0 : loggedRows.length === 0

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Platform stats */}
      {platform && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {([
            { icon: Gift,         label: 'Total Bounties',     value: platform.counts?.total ?? 0,     color: 'text-primary',        joule: false },
            { icon: CheckCircle2, label: 'Live (Approved)',    value: platform.counts?.approved ?? 0,  color: 'text-emerald-600',    joule: false },
            { icon: Trophy,       label: 'Completed',          value: platform.counts?.completed ?? 0, color: 'text-blue-500',       joule: false },
            { icon: Zap,          label: 'Joules Distributed', value: platform.joulesDistributed ?? 0, color: 'text-amber-500',      joule: true  },
          ] as const).map(({ icon: Icon, label, value, color, joule }) => (
            <div key={label} className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className={`w-4 h-4 ${color}`} /> {label}
              </div>
              <div className={`mt-2 text-2xl font-bold flex items-center gap-1.5 ${color}`}>
                {typeof value === 'number' ? value.toLocaleString() : value}
                {joule && <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-4 h-4 flex-shrink-0" alt="J" />}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ratios strip */}
      {platform && (
        <div className="rounded-xl border bg-card/60 divide-y sm:divide-y-0 sm:divide-x divide-border flex flex-col sm:flex-row overflow-hidden">
          {([
            { icon: Clock,         label: 'Pending Review',     value: platform.counts?.pending ?? 0,           color: 'text-amber-500' },
            { icon: XCircle,       label: 'Expired',            value: platform.counts?.expired ?? 0,           color: 'text-muted-foreground' },
            { icon: XCircle,       label: 'Denied',             value: platform.counts?.denied ?? 0,            color: 'text-red-500' },
            { icon: TrendingUp,    label: 'Completion Rate',    value: `${ratios?.completionRate ?? 0}%`,        color: 'text-blue-500' },

            { icon: AlertTriangle, label: 'Escalations',        value: platform.pendingEscalations ?? 0,        color: 'text-amber-500' },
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

      {/* Sub-tabs table container */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col">
        {/* Tab header and Search */}
        <div className="border-b px-5 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-6">
            {(['listings', 'hunters', 'guests', 'logged-in'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setSubTab(tab)}
                className={`flex items-center gap-2 text-sm font-medium pb-3 border-b-2 transition-colors whitespace-nowrap ${
                  subTab === tab
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab === 'listings' && <Gift className="w-4 h-4" />}
                {tab === 'hunters' && <Trophy className="w-4 h-4" />}
                {tab === 'guests' && <UserRound className="w-4 h-4" />}
                {tab === 'logged-in' && <Users className="w-4 h-4" />}
                {tab === 'listings' ? 'Listings' : 
                 tab === 'hunters' ? 'Top Hunters' : 
                 tab === 'guests' ? 'Bot (Guests)' : 'Bot (Logged-in)'}
              </button>
            ))}
          </div>
          
          <div className="pb-3 flex-shrink-0 w-full sm:w-64">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                 placeholder="Search records..."
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
                 className="pl-9 h-9 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-h-[300px]">
          {loading && (accumulatedListings.length === 0 && accumulatedGuests.length === 0 && accumulatedLoggedIn.length === 0 && accumulatedHunters.length === 0) ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-muted" />
                  <div className="h-4 flex-1 bg-muted rounded" />
                  <div className="h-4 w-16 bg-muted rounded" />
                </div>
              ))}
            </div>
          ) : isCurrentEmpty ? (
            <div className="py-20 text-center text-muted-foreground text-sm flex flex-col items-center gap-2">
              <Box className="w-8 h-8 opacity-20" />
              <p className="font-medium">No records found for this period</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              
              {/* LISTINGS TAB */}
              {subTab === 'listings' && (
                <table className="w-full text-sm text-left align-middle">
                  <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
                    <tr>
                      <th className="px-4 py-3 font-medium">
                        <div className="flex items-center gap-2">
                          Bounty
                          <button
                            type="button"
                            onClick={() => handleListingSort('agentCreated')}
                            title="Toggle AI / Manual"
                            className={`flex items-center gap-0.5 text-[9px] font-semibold border rounded-full px-1.5 py-0.5 no-underline outline-none transition-colors ${listingSort?.key === 'agentCreated' ? 'border-primary text-primary bg-primary/10' : 'border-border/50 text-muted-foreground/60 hover:border-border hover:text-foreground'}`}
                          >
                            <Bot className={`w-2.5 h-2.5 flex-shrink-0 ${listingSort?.key === 'agentCreated' ? 'text-primary' : ''}`} />
                            {listingSort?.key === 'agentCreated' ? (listingSort.dir === 'desc' ? 'AI first' : 'Manual first') : 'AI / Manual'}
                          </button>
                        </div>
                      </th>
                      {([
                        { key: 'status' as ListingSortKey,        label: 'Status',     align: 'center' },
                        { key: 'applicantCount' as ListingSortKey, label: 'Applicants', align: 'center' },
                      ] as const).map(({ key, label, align }) => (
                        <th key={key} className={`px-4 py-3 font-medium text-${align}`}>
                          <button
                            type="button"
                            onClick={() => handleListingSort(key)}
                            className="flex items-center justify-center gap-1 w-full no-underline outline-none hover:text-foreground transition-colors font-medium"
                          >
                            {label}
                            <ArrowUpDown className={`w-3 h-3 flex-shrink-0 transition-colors ${listingSort?.key === key ? 'text-primary opacity-100' : 'opacity-30'}`} />
                          </button>
                        </th>
                      ))}
                      <th className="px-4 py-3 font-medium text-center">Views</th>
                      <th className="px-4 py-3 font-medium text-center">
                        <button type="button" onClick={() => handleListingSort('price')} className="flex items-center justify-center gap-1 w-full no-underline outline-none hover:text-foreground transition-colors font-medium">
                          Price
                          <ArrowUpDown className={`w-3 h-3 flex-shrink-0 transition-colors ${listingSort?.key === 'price' ? 'text-primary opacity-100' : 'opacity-30'}`} />
                        </button>
                      </th>
                      <th className="px-4 py-3 font-medium text-center">Escrow Breakdown</th>
                      <th className="px-4 py-3 font-medium text-center">
                        <button type="button" onClick={() => handleListingSort('completionDate')} className="flex items-center justify-center gap-1 w-full no-underline outline-none hover:text-foreground transition-colors font-medium">
                          Deadline
                          <ArrowUpDown className={`w-3 h-3 flex-shrink-0 transition-colors ${listingSort?.key === 'completionDate' ? 'text-primary opacity-100' : 'opacity-30'}`} />
                        </button>
                      </th>
                      <th className="px-4 py-3 font-medium text-center">
                        <button type="button" onClick={() => handleListingSort('createdAt')} className="flex items-center justify-center gap-1 w-full no-underline outline-none hover:text-foreground transition-colors font-medium">
                          Created
                          <ArrowUpDown className={`w-3 h-3 flex-shrink-0 transition-colors ${listingSort?.key === 'createdAt' ? 'text-primary opacity-100' : 'opacity-30'}`} />
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {listings.map((row: any) => (
                      <tr key={row.id} className="hover:bg-muted/30 transition-colors group">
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
                        <td className="px-4 py-3 text-center">
                          <StatusBadge status={row.status} effectiveStatus={row.effectiveStatus} />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex flex-col items-center gap-0.5">
                            <span className="font-semibold text-sm">{row.applicantCount}</span>
                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <span className="text-emerald-600">{row.approvedApplicants}✓</span>
                              {row.pendingApplicants > 0 && <span className="text-amber-500">{row.pendingApplicants}⏳</span>}
                              {row.rejectedApplicants > 0 && <span className="text-red-400">{row.rejectedApplicants}✗</span>}
                            </div>
                            {row.winners > 0 && (
                              <span className="text-[10px] text-amber-500 flex items-center gap-0.5">
                                <Trophy className="w-2.5 h-2.5" />{row.winners} winner{row.winners > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="font-semibold text-sm">{row.views?.toLocaleString() || 0}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1 font-semibold text-amber-500">
                            {(row.price || 0).toLocaleString()}
                            <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5 flex-shrink-0" alt="J" />
                          </div>
                        </td>
                        {/* Escrow Breakdown — per-bounty split of price into released/escrowed/pending. */}
                        <td className="px-4 py-3 text-center">
                          <div className="flex flex-col items-center gap-0.5 text-[10px] font-semibold">
                            {row.releasedJoules > 0 && (
                              <span className="inline-flex items-center gap-1 text-emerald-600">
                                <CheckCircle2 className="w-2.5 h-2.5" />{row.releasedJoules.toLocaleString()} released
                              </span>
                            )}
                            {row.escrowedJoules > 0 && (
                              <span className="inline-flex items-center gap-1 text-primary">
                                <Wallet className="w-2.5 h-2.5" />{row.escrowedJoules.toLocaleString()} escrowed
                              </span>
                            )}
                            {row.pendingJoules > 0 && (
                              <span className="inline-flex items-center gap-1 text-amber-500">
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
                        <td className="px-4 py-3 text-center">
                          <div className="flex flex-col items-center gap-0.5">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Calendar className="w-3 h-3" />
                              {fmt(row.completionDate, tz)}
                            </span>
                            {row.isOverdue && row.effectiveStatus !== 'completed' && (
                              <span className="text-[10px] text-red-400">Overdue</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-muted-foreground">
                          {fmt(row.createdAt, tz)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* HUNTERS TAB */}
              {subTab === 'hunters' && (
                <table className="w-full text-sm text-left align-middle">
                  <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
                    <tr>
                      <th className="px-4 py-3 font-medium w-16 text-center">Rank</th>
                      <th className="px-4 py-3 font-medium">Hunter</th>
                      <th className="px-4 py-3 font-medium text-right">Joules Earned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {topHunters.map((h: any, i: number) => (
                      <tr key={h.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 text-center text-xs font-mono text-muted-foreground">#{i + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                              <img src={getProfileImageUrl(h.profileImage)} alt={h.user_name} className="w-8 h-8 rounded-full object-cover ring-1 ring-border flex-shrink-0" />
                            <Link
                              href={`/users/${h.user_name}`}
                              className="font-medium text-sm truncate hover:text-primary hover:underline transition-colors"
                            >
                              {h.user_name || 'Unknown'}
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1 font-bold text-amber-500">
                            {(h.joulesTotalEarned || 0).toLocaleString()}
                            <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5 flex-shrink-0" alt="J" />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* GUESTS TAB */}
              {subTab === 'guests' && (
                <table className="w-full text-sm text-left align-middle">
                  <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
                    <tr>
                      <th className="px-4 py-3 font-medium w-[280px]">Guest ID</th>
                      <th className="px-4 py-3 font-medium text-center">Token Usage</th>
                      <th className="px-4 py-3 font-medium text-center">Phase</th>
                      <th className="px-4 py-3 font-medium text-center">Status</th>
                      <th className="px-4 py-3 font-medium text-center">Messages</th>
                      <th className="px-4 py-3 font-medium text-center">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {guestRows.map((row: any, idx: number) => (
                      <tr key={row.id || idx} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="text-muted-foreground/50 w-6 text-xs font-mono">#{idx + 1}</span>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center flex-shrink-0">
                              <UserRound className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-medium text-xs truncate max-w-[160px]" title={row.guestLabel}>{row.guestLabel}</span>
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
                            row.status === 'migrated'  ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/25' :
                            row.status === 'exhausted' ? 'bg-amber-500/15 text-amber-600 border-amber-500/25' :
                            'bg-muted text-muted-foreground border-border'
                          }`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-medium">{row.messagesExchanged ?? 0}</td>
                        <td className="px-4 py-3 text-center text-xs text-muted-foreground">{fmt(row.lastActive, tz)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* LOGGED-IN TAB */}
              {subTab === 'logged-in' && (
                <table className="w-full text-sm text-left align-middle">
                  <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
                    <tr>
                      <th className="px-4 py-3 font-medium w-[280px]">User</th>
                      <th className="px-4 py-3 font-medium text-center">Total Sessions</th>
                      <th className="px-4 py-3 font-medium text-center">Published</th>
                      <th className="px-4 py-3 font-medium text-center">Saved</th>
                      <th className="px-4 py-3 font-medium text-center">Abandoned</th>
                      <th className="px-4 py-3 font-medium text-center">Tokens Used</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {loggedRows.map((row: any, idx: number) => (
                      <tr key={row.id || idx} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="text-muted-foreground/50 w-6 text-xs font-mono">#{idx + 1}</span>
                            {row.profileImage ? (
                              <img src={row.profileImage} alt={row.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary ring-1 ring-primary/30">
                                {(row.name ?? '?').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <Link href={`/users/${row.name}`} className="font-semibold truncate max-w-[160px] hover:text-primary hover:underline transition-colors" title={row.name}>
                              {row.name ?? 'Unknown'}
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center font-medium">{row.totalSessions ?? 0}</td>
                        <td className="px-4 py-3 text-center font-medium text-emerald-600">{row.publishedSessions ?? 0}</td>
                        <td className="px-4 py-3 text-center text-muted-foreground">{row.savedSessions ?? 0}</td>
                        <td className="px-4 py-3 text-center text-amber-500">{row.abandonedSessions ?? 0}</td>
                        <td className="px-4 py-3 text-center text-muted-foreground">{(row.tokensUsed ?? 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Intersection Observer target */}
              {hasMore && (
                <div ref={loadMoreRef} className="py-6 flex items-center justify-center">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground animate-spin" />
                    Loading more...
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  )
}


function BountyExportButton({ subTab, hasData = true }: { subTab: 'listings' | 'hunters' | 'guests' | 'logged-in'; hasData?: boolean }) {
  const win = useWindowParams()
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)
    try {
      const backendTypeMap: Record<string, string | null> = {
        listings:    'bounties',
        hunters:     'hunters',
        'logged-in': 'sessions',
        guests:      null,
      }
      const backendType = backendTypeMap[subTab] ?? null

      if (backendType) {
        const url = `${BACKEND_URL}/api/bounties/export?type=${backendType}&${winQs(win)}`
        const res = await fetch(url, { credentials: 'include' })
        if (!res.ok) throw new Error(`Export failed: ${res.status}`)
        const blob = await res.blob()
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `bounty_${backendType}_${windowSlug(win)}_${dayInTz(new Date(), win.tz)}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(a.href)
      } else {
        // Guest sessions — no backend endpoint; user should use the in-table export
        toast.info('Guest session export is available from the table Export CSV button.')
      }
    } catch (e) {
      console.error('[BountyExport]', e)
      toast.error('Failed to export bounties. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={loading || !hasData}
      className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
    >
      {loading
        ? <><span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /> Exporting…</>
        : <><Download className="w-4 h-4" /> Export CSV</>
      }
    </Button>
  )
}

/**
 * CSV straight from the backend's admin export endpoint (same window, one row per record, 100k-row cap
 * flagged by header). Used where the page has no client-side list to export: Search terms and Coupons.
 */
function ServerExportButton({ dataset, filePrefix }: { dataset: 'searches' | 'coupons'; filePrefix: string }) {
  const win = useWindowParams()
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${BACKEND_URL}/api/analytics/admin/export?dataset=${dataset}&format=csv&${winQs(win)}`, { credentials: 'include' })
      if (!res.ok) throw new Error(`Export failed: ${res.status}`)
      const rows = Number(res.headers.get('X-Export-Row-Count') || 0)
      if (res.headers.get('X-Export-Truncated') === 'true') toast.warning('Export stopped at the 100,000-row limit. Narrow the date range and export again.')
      else if (rows === 0) toast.info('No records in this period; the file has headers only.')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${filePrefix}_${windowSlug(win)}_${dayInTz(new Date(), win.tz)}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error('[ServerExport]', e)
      toast.error('Failed to export. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={loading}
      className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
    >
      <Download className="w-4 h-4" /> {loading ? 'Exporting…' : 'Export CSV'}
    </Button>
  )
}

function GameStatsExportButton({ rows, playerType }: { rows: ReturnType<typeof normalizeGamePlayer>[]; playerType: GamePlayerType }) {
  const win = useWindowParams()
  const filtered = playerType === 'all' ? rows : rows.filter(r => playerType === 'guests' ? r.isGuest : !r.isGuest)

  const handleExport = () => {
    if (!filtered.length) return
    const headers = ['Name', 'Type', 'Games Played', 'Streak', 'Weekly Won', 'Total Won', 'Rank']
    const csvRows = filtered.map(r => [
      r.name || '',
      r.isGuest ? 'Guest' : 'Logged-in',
      r.totalGamesPlayed,
      r.currentStreak,
      r.weeklyCoins,
      r.totalCoins,
      r.rank,
    ])
    downloadCsv(`game_stats_${playerType}_${windowSlug(win)}_${dayInTz(new Date(), win.tz)}.csv`, toCsv(headers, csvRows))
  }

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={!filtered.length}
      className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
    >
      <Download className="w-4 h-4" /> Export CSV
    </Button>
  )
}

// ── Coupon Analytics Inline View ─────────────────────────────────────────────

const COUPON_CATEGORY_LABEL: Record<string, string> = {
  joules: 'Joule Purchase',
  courses: 'Courses',
  workshops: 'Workshops',
  products: 'Products',
  apps: 'AI Apps',
}

const COUPON_STATUS_STYLES: Record<string, string> = {
  active: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/25',
  scheduled: 'bg-blue-500/15 text-blue-600 border-blue-500/25',
  expired: 'bg-muted text-muted-foreground border-border',
  inactive: 'bg-red-500/15 text-red-500 border-red-500/25',
}

function CouponAnalyticsInlineView() {
  const win = useWindowParams()
  const wq = winQs(win)
  const { tz } = win
  const [docs, setDocs] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const LIMIT = 20

  // Reset when the date range changes
  useEffect(() => {
    setPage(1)
    setDocs([])
    setExpanded(new Set())
  }, [wq])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch(`${BACKEND_URL}/api/analytics/coupons?${wq}&page=${page}&limit=${LIMIT}&sort=used`, { credentials: 'include' })
      .then(r => (r.ok ? r.json() : {}))
      .then((d: any) => {
        if (cancelled) return
        setSummary(d?.summary || null)
        setTotalPages(d?.totalPages ?? 1)
        setDocs(prev => (page === 1 ? (d?.docs || []) : [...prev, ...(d?.docs || [])]))
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [wq, page])

  const toggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const filtered = useMemo(() => {
    if (!searchTerm) return docs
    const q = searchTerm.toLowerCase()
    return docs.filter(c =>
      String(c.code || '').toLowerCase().includes(q) ||
      String(c.appliesTo || '').toLowerCase().includes(q) ||
      String(c.description || '').toLowerCase().includes(q),
    )
  }, [docs, searchTerm])

  const hasMore = page < totalPages
  const discountLabel = (c: any) => (c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`)

  const summaryCards = [
    { icon: Ticket, label: 'Total Coupons', value: summary?.totalCoupons ?? 0, color: 'text-pink-500' },
    { icon: CheckCircle2, label: 'Active Now', value: summary?.activeCoupons ?? 0, color: 'text-emerald-600' },
    { icon: TrendingUp, label: 'Redemptions', value: summary?.totalRedemptions ?? 0, color: 'text-blue-500' },
    { icon: DollarSign, label: 'Discount Given', value: `₹${(summary?.totalDiscountGiven ?? 0).toLocaleString()}`, color: 'text-green-600' },
    { icon: Users, label: 'Unique Users', value: summary?.uniqueUsers ?? 0, color: 'text-purple-500' },
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Summary cards */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {summaryCards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon className={`w-4 h-4 ${color}`} /> {label}
            </div>
            <div className={`mt-2 text-xl font-bold ${color}`}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </div>
          </div>
        ))}
      </div>

      {/* Header + search */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">Coupons</h3>
          <p className="text-sm text-muted-foreground">
            Every coupon with its usage in the selected period. Click a row to see who redeemed it.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search code / category…"
            className="pl-9 h-9 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left align-middle min-w-[900px]">
          <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
            <tr>
              <th className="px-4 py-3 font-medium w-[220px]">Coupon</th>
              <th className="px-4 py-3 font-medium text-center">Status</th>
              <th className="px-4 py-3 font-medium text-center">Discount</th>
              <th className="px-4 py-3 font-medium text-center">Redemptions</th>
              <th className="px-4 py-3 font-medium text-center">Discount Given</th>
              <th className="px-4 py-3 font-medium text-center">Users</th>
              <th className="px-4 py-3 font-medium text-center">Usage / Limit</th>
              <th className="px-4 py-3 font-medium text-center">Validity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && docs.length === 0 ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3" colSpan={8}>
                    <div className="h-5 w-full bg-muted rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="h-56 text-center text-muted-foreground">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Ticket className="w-8 h-8 opacity-20" />
                    <p className="font-medium">No coupons found for this period</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((c: any) => {
                const isOpen = expanded.has(String(c.id))
                return (
                  <Fragment key={c.id}>
                    <tr
                      className="hover:bg-muted/30 transition-colors cursor-pointer"
                      onClick={() => toggle(String(c.id))}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {isOpen ? <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                          <div className="min-w-0">
                            <div className="font-mono font-semibold text-secondary-foreground truncate">{c.code}</div>
                            <div className="text-[10px] text-muted-foreground">
                              {COUPON_CATEGORY_LABEL[c.appliesTo] || 'Legacy'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${COUPON_STATUS_STYLES[c.status] ?? COUPON_STATUS_STYLES.inactive}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-medium">
                        <span className="inline-flex items-center gap-1">
                          {c.discountType === 'percentage' && <Percent className="w-3 h-3 text-muted-foreground" />}
                          {discountLabel(c)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-blue-600">{c.redemptions.toLocaleString()}</td>
                      <td className="px-4 py-3 text-center font-semibold text-green-600">₹{(c.discountGiven || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">{c.uniqueUsers}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {c.usageCountLifetime}{c.usageLimit ? ` / ${c.usageLimit}` : ''}
                        {c.perUserLimit ? <span className="block text-[10px]">{c.perUserLimit}/user</span> : null}
                      </td>
                      <td className="px-4 py-3 text-center text-[11px] text-muted-foreground whitespace-nowrap">
                        {c.validFrom || c.validUntil ? `${fmt(c.validFrom, tz)} → ${fmt(c.validUntil, tz)}` : 'No expiry'}
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="bg-muted/20">
                        <td colSpan={8} className="px-4 py-4">
                          <div className="grid gap-4 lg:grid-cols-3">
                            {/* Config */}
                            <div className="space-y-1.5 text-xs">
                              <p className="font-semibold text-muted-foreground uppercase text-[10px] tracking-wide">Configuration</p>
                              <div className="flex justify-between"><span className="text-muted-foreground">Category</span><span>{COUPON_CATEGORY_LABEL[c.appliesTo] || 'Legacy'}</span></div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>{discountLabel(c)}{c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ''}</span></div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Min. order</span><span>{c.minimumAmount ? `₹${c.minimumAmount}` : '—'}</span></div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Total limit</span><span>{c.usageLimit ?? 'Unlimited'}</span></div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Per-user limit</span><span>{c.perUserLimit ?? 'Unlimited'}</span></div>
                              <div className="flex justify-between"><span className="text-muted-foreground">Used?</span><span>{c.isUsed ? 'Yes' : 'Not used yet'}</span></div>
                              {c.description ? <div className="pt-1 text-muted-foreground italic">{c.description}</div> : null}
                            </div>

                            {/* Users who used it */}
                            <div className="lg:col-span-2 space-y-2">
                              <p className="font-semibold text-muted-foreground uppercase text-[10px] tracking-wide">
                                Redeemed by ({c.usedBy?.length || 0} {c.usedBy?.length === 1 ? 'user' : 'users'})
                              </p>
                              {(!c.usedBy || c.usedBy.length === 0) ? (
                                <p className="text-xs text-muted-foreground">No redemptions in this period.</p>
                              ) : (
                                <div className="rounded-lg border divide-y max-h-64 overflow-y-auto">
                                  {c.usedBy.map((u: any, i: number) => (
                                    <div key={i} className="flex items-center justify-between gap-3 px-3 py-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        {u.avatar ? (
                                          <img src={getProfileImageUrl(u.avatar)} alt={u.name} className="w-6 h-6 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
                                        ) : (
                                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary flex-shrink-0">
                                            {(u.name || '?').charAt(0).toUpperCase()}
                                          </div>
                                        )}
                                        <div className="min-w-0">
                                          {u.user_name ? (
                                            <Link href={`/users/${u.user_name}`} className="text-xs font-medium truncate hover:text-primary hover:underline transition-colors block max-w-[160px]">
                                              {u.name}
                                            </Link>
                                          ) : (
                                            <span className="text-xs font-medium truncate block max-w-[160px]">{u.name}</span>
                                          )}
                                          {u.email ? <span className="text-[10px] text-muted-foreground truncate block max-w-[180px]">{u.email}</span> : null}
                                        </div>
                                      </div>
                                      <div className="text-right flex-shrink-0">
                                        <div className="text-xs font-semibold text-green-600">₹{(u.discountReceived || 0).toLocaleString()}</div>
                                        <div className="text-[10px] text-muted-foreground">{u.timesUsed}× used</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Load more */}
      {hasMore && !searchTerm && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setPage(p => p + 1)} disabled={loading}>
            {loading ? 'Loading…' : 'Load More'}
          </Button>
        </div>
      )}
      <div className="text-xs text-muted-foreground text-center">Showing {filtered.length} coupons</div>
    </div>
  )
}

// ── Cookie Consent Inline View ───────────────────────────────────────────────

const CONSENT_ACTION_STYLES: Record<string, string> = {
  accept_all: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/25',
  reject_all: 'bg-red-500/15 text-red-500 border-red-500/25',
  custom: 'bg-blue-500/15 text-blue-600 border-blue-500/25',
}
const CONSENT_ACTION_LABEL: Record<string, string> = {
  accept_all: 'Accept All',
  reject_all: 'Reject All',
  custom: 'Custom',
}

/** Plain-text version for search/CSV — same precedence as VisitorCell's rendering. Module-level so both the table view and the export button share one definition. */
function consentVisitorLabel(c: any): string {
  if (!c.user) return `Guest (${(c.anonymousConsentId || '').slice(0, 12)})`
  if (typeof c.user === 'string') return c.user // unpopulated id fallback
  return c.user.user_name || c.user.email || 'Registered user'
}

/** Same predicate the visible table's search box filters by — shared with the export button so "Export CSV" always exports exactly what's currently on screen, not the unfiltered range. */
function matchesConsentSearch(c: any, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  return (
    String(c.page || '').toLowerCase().includes(q) ||
    String(c.anonymousConsentId || '').toLowerCase().includes(q) ||
    String(c.user?.email || '').toLowerCase().includes(q) ||
    consentVisitorLabel(c).toLowerCase().includes(q)
  )
}

/** Explicit hour12 — toLocaleString()'s bare form follows the browser/OS locale, which can silently render 24-hour time; this table should always show a 12-hour clock with AM/PM regardless. */
function formatConsentDate(iso: string, tz: string): string {
  return new Date(iso).toLocaleString('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

function ConsentAnalyticsInlineView({
  actionFilter,
  onActionFilterChange,
  searchTerm,
  onSearchChange,
}: {
  /** 'all' | 'accept_all' | 'reject_all' | 'custom' — lifted for the same reason as searchTerm. */
  actionFilter: string
  onActionFilterChange: (v: string) => void
  /** Lifted to the parent so ConsentExportButton (rendered in the toolbar, outside this component) can export exactly what's currently searched — see matchesConsentSearch. */
  searchTerm: string
  onSearchChange: (v: string) => void
}) {
  const win = useWindowParams()
  const wq = winQs(win)
  const { tz } = win
  const [docs, setDocs] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  // The find() result's own totalDocs — unlike summary.total (always the full,
  // action-unfiltered breakdown for the range), this reflects actionFilter too,
  // so "Showing X of Y" is accurate when a filter is active.
  const [listTotal, setListTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const LIMIT = 20

  useEffect(() => {
    setPage(1)
    setDocs([])
  }, [wq, actionFilter])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const actionParam = actionFilter && actionFilter !== 'all' ? `&action=${actionFilter}` : ''
    fetch(`${BACKEND_URL}/api/analytics/consent/list?${wq}${actionParam}&page=${page}&limit=${LIMIT}&sort=recent`, { credentials: 'include' })
      .then(r => (r.ok ? r.json() : {}))
      .then((d: any) => {
        if (cancelled) return
        setSummary(d?.summary || null)
        setTotalPages(d?.totalPages ?? 1)
        setListTotal(d?.totalDocs ?? 0)
        setDocs(prev => (page === 1 ? (d?.docs || []) : [...prev, ...(d?.docs || [])]))
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [wq, actionFilter, page])

  /**
   * Logged-in visitor: username links out to their public profile (new tab)
   * with email shown underneath. Guest: no raw IP is ever stored (only a
   * one-way ipHash — see CookieConsents.ts) so there's nothing to show
   * there by design; the anonymousConsentId is shown instead — it's already
   * safely stored, non-reversible to any real identity, and lets an admin
   * tell two different guest visitors' decisions apart.
   */
  const VisitorCell = ({ c }: { c: any }) => {
    if (!c.user || typeof c.user === 'string') {
      return (
        <div className="min-w-0">
          <span className="text-muted-foreground">Guest</span>
          {c.anonymousConsentId && (
            <div className="text-[10px] text-muted-foreground/70 font-mono truncate max-w-[160px]" title={c.anonymousConsentId}>
              {c.anonymousConsentId.slice(0, 14)}…
            </div>
          )}
        </div>
      )
    }
    const name = c.user.user_name || c.user.email || 'Registered user'
    return (
      <div className="min-w-0">
        {c.user.user_name ? (
          <Link
            href={`/users/${c.user.user_name}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-secondary-foreground hover:text-primary hover:underline transition-colors truncate max-w-[160px] block"
          >
            {name}
          </Link>
        ) : (
          <span className="font-medium truncate max-w-[160px] block">{name}</span>
        )}
        {c.user.email && (
          <div className="text-[10px] text-muted-foreground truncate max-w-[180px]">{c.user.email}</div>
        )}
      </div>
    )
  }

  const filtered = useMemo(
    () => docs.filter((c: any) => matchesConsentSearch(c, searchTerm)),
    [docs, searchTerm],
  )

  const hasMore = page < totalPages

  const summaryCards = [
    { icon: Cookie, label: 'Total Decisions', value: summary?.total ?? 0, color: 'text-amber-500', filterValue: 'all' },
    { icon: ShieldCheck, label: 'Accept All', value: summary?.acceptAll ?? 0, color: 'text-emerald-600', filterValue: 'accept_all' },
    { icon: ShieldX, label: 'Reject All', value: summary?.rejectAll ?? 0, color: 'text-red-500', filterValue: 'reject_all' },
    { icon: SlidersHorizontal, label: 'Custom', value: summary?.custom ?? 0, color: 'text-blue-500', filterValue: 'custom' },
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Summary cards — always reflect the full date-range breakdown regardless
          of actionFilter (so "41% rejected" stays visible while drilling into
          just those rows); clicking one is a shortcut to set that same filter. */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        {summaryCards.map(({ icon: Icon, label, value, color, filterValue }) => {
          const isActive = actionFilter === filterValue
          return (
            <button
              key={label}
              type="button"
              onClick={() => onActionFilterChange(filterValue)}
              className={`text-left rounded-xl border bg-card p-4 transition-colors hover:bg-muted/40 ${isActive ? 'ring-2 ring-primary border-primary/50' : ''}`}
            >
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Icon className={`w-4 h-4 ${color}`} /> {label}
              </div>
              <div className={`mt-2 text-xl font-bold ${color}`}>{value.toLocaleString()}</div>
            </button>
          )
        })}
      </div>

      {/* Header + search */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">Cookie Consent Decisions</h3>
          <p className="text-sm text-muted-foreground">
            Every visitor decision on the cookie banner in the selected period — for GDPR/CCPA accountability records.
            {actionFilter !== 'all' && (
              <> Showing <span className="font-medium text-foreground">{CONSENT_ACTION_LABEL[actionFilter] ?? actionFilter}</span> only —{' '}
                <button type="button" className="underline hover:text-foreground" onClick={() => onActionFilterChange('all')}>clear filter</button>.
              </>
            )}
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search page / visitor / id…"
            className="pl-9 h-9 text-sm"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left align-middle min-w-[800px]">
          <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
            <tr>
              <th className="px-4 py-3 font-medium">Decision</th>
              <th className="px-4 py-3 font-medium text-center">Analytics</th>
              <th className="px-4 py-3 font-medium text-center">Marketing</th>
              <th className="px-4 py-3 font-medium">Visitor</th>
              <th className="px-4 py-3 font-medium">Page</th>
              <th className="px-4 py-3 font-medium text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && docs.length === 0 ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3" colSpan={6}>
                    <div className="h-5 w-full bg-muted rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="h-56 text-center text-muted-foreground">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Cookie className="w-8 h-8 opacity-20" />
                    <p className="font-medium">No consent decisions found for this period</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((c: any) => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${CONSENT_ACTION_STYLES[c.action] ?? CONSENT_ACTION_STYLES.custom}`}>
                      {CONSENT_ACTION_LABEL[c.action] ?? c.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {c.analytics ? <CheckCircle2 className="w-4 h-4 text-emerald-600 inline" /> : <XCircle className="w-4 h-4 text-muted-foreground/40 inline" />}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {c.marketing ? <CheckCircle2 className="w-4 h-4 text-emerald-600 inline" /> : <XCircle className="w-4 h-4 text-muted-foreground/40 inline" />}
                  </td>
                  <td className="px-4 py-3"><VisitorCell c={c} /></td>
                  <td className="px-4 py-3 text-muted-foreground truncate max-w-[180px]" title={c.page}>{c.page || '—'}</td>
                  <td className="px-4 py-3 text-right text-[11px] text-muted-foreground whitespace-nowrap">
                    {c.createdAt ? formatConsentDate(c.createdAt, tz) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Load more */}
      {hasMore && !searchTerm && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setPage(p => p + 1)} disabled={loading}>
            {loading ? 'Loading…' : 'Load More'}
          </Button>
        </div>
      )}
      <div className="text-xs text-muted-foreground text-center">Showing {filtered.length} of {listTotal} decisions</div>
    </div>
  )
}

function ConsentExportButton({ actionFilter, searchTerm }: { actionFilter: string; searchTerm: string }) {
  const win = useWindowParams()
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      // A dedicated fetch at export time, not whatever's already paginated
      // into view — the visible list only holds "Load More"-loaded pages,
      // but an export should cover every matching record for the range.
      // The search box's filter is then re-applied client-side (same
      // matchesConsentSearch predicate the visible table uses), so the
      // export always matches exactly what's on screen — searched or not.
      const actionParam = actionFilter && actionFilter !== 'all' ? `&action=${actionFilter}` : ''
      // The endpoint clamps `limit` to 100, so walk every page.
      const all = await fetchAllPages(
        async (p) => {
          const res = await fetch(`${BACKEND_URL}/api/analytics/consent/list?${winQs(win)}${actionParam}&page=${p}&limit=100&sort=recent`, { credentials: 'include' })
          if (!res.ok) throw new Error(`consent export page ${p} failed`)
          return res.json()
        },
        (d) => d?.docs,
        (d) => !!d?.hasNextPage,
      )
      const docs: any[] = all.docs.filter((c: any) => matchesConsentSearch(c, searchTerm))
      if (!docs.length) {
        toast.error('No consent records to export')
        return
      }
      if (all.capped) toast.warning('Export stopped at the 500-page safety limit, so it may be incomplete. Narrow the date range and export again.')

      const headers = ['Date', 'Action', 'Analytics', 'Marketing', 'Username', 'Email', 'Page', 'Policy Version', 'Anonymous ID']
      const csvRows = docs.map((c: any) => [
        c.createdAt ? new Date(c.createdAt).toISOString() : '',
        CONSENT_ACTION_LABEL[c.action] ?? c.action,
        c.analytics ? 'Yes' : 'No',
        c.marketing ? 'Yes' : 'No',
        c.user?.user_name || 'Guest',
        c.user?.email || '',
        c.page || '',
        c.policyVersion ?? '',
        c.anonymousConsentId || '',
      ])
      const filterSuffix = searchTerm ? '_filtered' : ''
      downloadCsv(`cookie_consent_${windowSlug(win)}${filterSuffix}_${dayInTz(new Date(), win.tz)}.csv`, toCsv(headers, csvRows))
    } catch {
      toast.error('Failed to export consent records. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
      title={searchTerm ? `Exports only rows matching "${searchTerm}"` : 'Exports every row in the selected date range'}
    >
      <Download className="w-4 h-4" /> {exporting ? 'Exporting…' : searchTerm ? 'Export CSV (filtered)' : 'Export CSV'}
    </Button>
  )
}

export const AdminAnalyticsDetailView = ({ viewId, user }: { viewId: string; user?: any }) => {
    const router = useRouter()
    const searchParams = useSearchParams()
    
    // Default Tab Logic
    const defaultTab = (VIEW_ID_TO_TAB[viewId] || 'purchasers') as TabKey
    const [activeTab, setActiveTab] = useState<TabKey>(defaultTab)
    
    // Shared filter (?range=&from=&to=&tz=): one source for every list, export and the header control.
    const filter = useAnalyticsFilter()
    const dateRange = filter.range
    const winQuery = winQs(useWindowParams())

    // Bounties sub tab state lifted here to show export button next to date filter
    const [bountySubTab, setBountySubTab] = useState<'listings' | 'hunters' | 'guests' | 'logged-in'>('listings')

    // Cookie Consent search term lifted here for the same reason — ConsentExportButton
    // (toolbar) needs it so "Export CSV" exports exactly what's currently searched.
    const [consentSearchTerm, setConsentSearchTerm] = useState('')
    // Cookie Consent action filter ('all' | 'accept_all' | 'reject_all' | 'custom') —
    // lifted for the same reason: the toolbar's export button needs it too.
    const [consentActionFilter, setConsentActionFilter] = useState<string>('all')
    const [hasBountyData, setHasBountyData] = useState(false)

    // Game Stats filters
    const [gamePlayerType, setGamePlayerType] = useState<GamePlayerType>(
        (searchParams.get('playerType') as GamePlayerType) || 'all'
    )
    const [gameFilter, setGameFilter] = useState<string>(
        searchParams.get('game') || 'all'
    )
    const [gameRows, setGameRows] = useState<ReturnType<typeof normalizeGamePlayer>[]>([])

    // Sort State
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({ key: 'value', direction: 'desc' })

    // Reply Modal
    const [replyModalOpen, setReplyModalOpen] = useState(false)
    const [selectedContact, setSelectedContact] = useState<any>(null)

    // Reset sort when tab changes
    useEffect(() => {
        setSortConfig({ key: 'value', direction: 'desc' })
    }, [activeTab])

    const backendSort = getBackendSortKey(activeTab, sortConfig.key, sortConfig.direction)

    // Separate Data Fetching for Tabs (Optimized) - Now with date range AND sort
    const { data: purchasersData, fetchNextPage: fetchPurchasers, hasNextPage: hasNextPurchasers, isPending: purchasersLoading, isFetchingNextPage: isFetchingPurchasersNext } = useAnalyticsList('purchasers', 20, { enabled: activeTab === 'purchasers', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: spendersData, fetchNextPage: fetchSpenders, hasNextPage: hasNextSpenders, isPending: spendersLoading, isFetchingNextPage: isFetchingSpendersNext } = useAnalyticsList('spenders', 20, { enabled: activeTab === 'spenders', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: creatorsData, fetchNextPage: fetchCreators, hasNextPage: hasNextCreators, isPending: creatorsLoading, isFetchingNextPage: isFetchingCreatorsNext } = useAnalyticsList('creators', 20, { enabled: activeTab === 'creators', mode: 'admin', range: dateRange, sort: backendSort })
    // gamers tab uses GameStatsInlineView (self-fetching) — no useAnalyticsList needed
    const { data: referrersData, fetchNextPage: fetchReferrers, hasNextPage: hasNextReferrers, isPending: referrersLoading, isFetchingNextPage: isFetchingReferrersNext } = useAnalyticsList('referrers', 20, { enabled: activeTab === 'referrers', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: assetsData, fetchNextPage: fetchAssets, hasNextPage: hasNextAssets, isPending: assetsLoading, isFetchingNextPage: isFetchingAssetsNext } = useAnalyticsList('assets', 20, { enabled: activeTab === 'assets', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: appsData, fetchNextPage: fetchApps, hasNextPage: hasNextApps, isPending: appsLoading, isFetchingNextPage: isFetchingAppsNext } = useAnalyticsList('apps', 20, { enabled: activeTab === 'apps', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: battlesData, fetchNextPage: fetchBattles, hasNextPage: hasNextBattles, isPending: battlesLoading, isFetchingNextPage: isFetchingBattlesNext } = useAnalyticsList('battles', 20, { enabled: activeTab === 'battles', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: remixesData, fetchNextPage: fetchRemixes, hasNextPage: hasNextRemixes, isPending: remixesLoading, isFetchingNextPage: isFetchingRemixesNext } = useAnalyticsList('remixes', 20, { enabled: activeTab === 'remixes', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: communityEarnersData, fetchNextPage: fetchCommunityEarners, hasNextPage: hasNextCommunityEarners, isPending: communityEarnersLoading, isFetchingNextPage: isFetchingCommunityEarnersNext } = useAnalyticsList('community_earners', 20, { enabled: activeTab === 'community_earners', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: modelsData, fetchNextPage: fetchModels, hasNextPage: hasNextModels, isPending: modelsLoading, isFetchingNextPage: isFetchingModelsNext } = useAnalyticsList('models', 20, { enabled: activeTab === 'models', mode: 'admin', range: dateRange, sort: backendSort })
    // search tab uses SearchAnalyticsTable (self-fetching) — no useAnalyticsList needed
    const { data: promptsData, fetchNextPage: fetchPrompts, hasNextPage: hasNextPrompts, isPending: promptsLoading, isFetchingNextPage: isFetchingPromptsNext } = useAnalyticsList('prompts', 20, { enabled: activeTab === 'prompts', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: coursesData, fetchNextPage: fetchCourses, hasNextPage: hasNextCourses, isPending: coursesLoading, isFetchingNextPage: isFetchingCoursesNext } = useAnalyticsList('courses', 20, { enabled: activeTab === 'courses', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: workshopsData, fetchNextPage: fetchWorkshops, hasNextPage: hasNextWorkshops, isPending: workshopsLoading, isFetchingNextPage: isFetchingWorkshopsNext } = useAnalyticsList('workshops', 20, { enabled: activeTab === 'workshops', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: blogsData, fetchNextPage: fetchBlogs, hasNextPage: hasNextBlogs, isPending: blogsLoading, isFetchingNextPage: isFetchingBlogsNext } = useAnalyticsList('blogs', 20, { enabled: activeTab === 'blogs', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: contactQueriesData, fetchNextPage: fetchContactQueries, hasNextPage: hasNextContactQueries, isPending: contactQueriesLoading, isFetchingNextPage: isFetchingContactQueriesNext, refetch: refetchContactQueries } = useAnalyticsList('contact_queries', 20, { enabled: activeTab === 'contact_queries', mode: 'admin', range: dateRange })


    useEffect(() => {
        if (VIEW_ID_TO_TAB[viewId]) {
            setActiveTab(VIEW_ID_TO_TAB[viewId] as TabKey)
        }
    }, [viewId])

    const handleTabChange = (key: string) => {
        const view = Object.entries(VIEW_ID_TO_TAB).find(([, v]) => v === key)?.[0] || 'top-purchasers'
        router.push(`/dashboard/analytics/admin/view/${view}?${winQuery}`)
    }

    const handleSortChange = (key: SortKey) => {
        setSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
        }))
    }

    const renderMainContent = () => {
        const commonProps = {
            sortConfig,
            onSortChange: handleSortChange
        }

        switch (activeTab) {
            case 'purchasers': 
                return <AdminPerformanceList data={purchasersData?.pages.flatMap(p => p.docs) || []} type="purchasers" onLoadMore={fetchPurchasers} hasMore={hasNextPurchasers} isLoading={purchasersLoading} isFetchingNextPage={isFetchingPurchasersNext} {...commonProps} />
            case 'spenders': 
                return <AdminPerformanceList data={spendersData?.pages.flatMap(p => p.docs) || []} type="spenders" onLoadMore={fetchSpenders} hasMore={hasNextSpenders} isLoading={spendersLoading} isFetchingNextPage={isFetchingSpendersNext} {...commonProps} />
            case 'creators': 
                return <AdminPerformanceList data={creatorsData?.pages.flatMap(p => p.docs) || []} type="creators" onLoadMore={fetchCreators} hasMore={hasNextCreators} isLoading={creatorsLoading} isFetchingNextPage={isFetchingCreatorsNext} {...commonProps} />
            case 'gamers':
                return <GameStatsInlineView game={gameFilter} playerType={gamePlayerType} onPlayerTypeChange={setGamePlayerType} onRowsChange={setGameRows} />
            case 'referrers': 
                return <AdminPerformanceList data={referrersData?.pages.flatMap(p => p.docs) || []} type="referrers" onLoadMore={fetchReferrers} hasMore={hasNextReferrers} isLoading={referrersLoading} isFetchingNextPage={isFetchingReferrersNext} {...commonProps} />
            case 'referral_details':
                return <AdminReferralTable />
            case 'assets': 
                return <AdminPerformanceList data={assetsData?.pages.flatMap(p => p.docs) || []} type="assets" onLoadMore={fetchAssets} hasMore={hasNextAssets} isLoading={assetsLoading} isFetchingNextPage={isFetchingAssetsNext} {...commonProps} />
            case 'apps': 
                return <AdminPerformanceList data={appsData?.pages.flatMap(p => p.docs) || []} type="apps" onLoadMore={fetchApps} hasMore={hasNextApps} isLoading={appsLoading} isFetchingNextPage={isFetchingAppsNext} {...commonProps} />
            case 'battles': 
                return <AdminPerformanceList data={battlesData?.pages.flatMap(p => p.docs) || []} type="battles" onLoadMore={fetchBattles} hasMore={hasNextBattles} isLoading={battlesLoading} isFetchingNextPage={isFetchingBattlesNext} {...commonProps} />
            case 'remixes': 
                return <AdminPerformanceList data={remixesData?.pages.flatMap(p => p.docs) || []} type="remixes" onLoadMore={fetchRemixes} hasMore={hasNextRemixes} isLoading={remixesLoading} isFetchingNextPage={isFetchingRemixesNext} {...commonProps} />
            case 'community_earners': 
                return <AdminPerformanceList data={communityEarnersData?.pages.flatMap(p => p.docs) || []} type="community_earners" onLoadMore={fetchCommunityEarners} hasMore={hasNextCommunityEarners} isLoading={communityEarnersLoading} isFetchingNextPage={isFetchingCommunityEarnersNext} {...commonProps} />
            case 'models': 
                return <AdminPerformanceList data={modelsData?.pages.flatMap(p => p.docs) || []} type="models" onLoadMore={fetchModels} hasMore={hasNextModels} isLoading={modelsLoading} isFetchingNextPage={isFetchingModelsNext} {...commonProps} />
            case 'search': 
                return <SearchAnalyticsTable isWidget={false} />
            case 'prompts': 
                return <AdminPerformanceList data={promptsData?.pages.flatMap(p => p.docs) || []} type="prompts" onLoadMore={fetchPrompts} hasMore={hasNextPrompts} isLoading={promptsLoading} isFetchingNextPage={isFetchingPromptsNext} {...commonProps} />
            case 'courses': 
                return <AdminPerformanceList data={coursesData?.pages.flatMap(p => p.docs) || []} type="courses" onLoadMore={fetchCourses} hasMore={hasNextCourses} isLoading={coursesLoading} isFetchingNextPage={isFetchingCoursesNext} {...commonProps} />
            case 'workshops': 
                return <AdminPerformanceList data={workshopsData?.pages.flatMap(p => p.docs) || []} type="workshops" onLoadMore={fetchWorkshops} hasMore={hasNextWorkshops} isLoading={workshopsLoading} isFetchingNextPage={isFetchingWorkshopsNext} {...commonProps} />
            case 'blogs': 
                return <AdminPerformanceList data={blogsData?.pages.flatMap(p => p.docs) || []} type="blogs" onLoadMore={fetchBlogs} hasMore={hasNextBlogs} isLoading={blogsLoading} isFetchingNextPage={isFetchingBlogsNext} {...commonProps} />
            case 'orders':
                return <AdminOrdersTable isWidget={false} dateRange={dateRange} />
            case 'payouts':
                return <AdminPayoutsTable isWidget={false} dateRange={dateRange} />
            case 'bounties':
                return <BountyAdminInlineView subTab={bountySubTab} setSubTab={setBountySubTab} onHasDataChange={setHasBountyData} />
            case 'coupons':
                return <CouponAnalyticsInlineView />
            case 'announcements':
                return <AnnouncementAnalyticsView />
            case 'email_campaigns':
                return <EmailCampaignAnalyticsView />
            case 'email_agent':
                return <EmailAgentAnalyticsView />
            case 'cookie_consents':
                return <ConsentAnalyticsInlineView actionFilter={consentActionFilter} onActionFilterChange={setConsentActionFilter} searchTerm={consentSearchTerm} onSearchChange={setConsentSearchTerm} />
            case 'contact_queries':
                const queries = contactQueriesData?.pages.flatMap(p => p.docs) || []
                return (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                             <div className="space-y-1">
                                <h3 className="text-lg font-semibold capitalize">Contact Inquiries</h3>
                                <p className="text-sm text-muted-foreground">User messages and feedback.</p>
                             </div>
                        </div>
                        
                        <div className="rounded-xl border bg-card shadow-sm overflow-x-auto">
                             <Table className="table-fixed min-w-[800px]">
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead className="w-[120px] min-w-[120px]">Date</TableHead>
                                        <TableHead className="w-[250px] min-w-[250px]">User / Email</TableHead>
                                        <TableHead>Query</TableHead>
                                        <TableHead className="w-[90px]">Status</TableHead>
                                        <TableHead className="text-right w-[100px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {contactQueriesLoading ? (
                                        Array.from({ length: 5 }).map((_, i) => (
                                            <TableRow key={i}>
                                                <TableCell><Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-40 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-60 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                                <TableCell><Skeleton className="h-8 w-16 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : (!queries || queries.length === 0) ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-64 text-center text-muted-foreground">
                                                No inquiries found for this period.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        queries.map((q: any) => (
                                            <TableRow key={q.id}>
                                                <TableCell className="align-top whitespace-nowrap text-sm text-muted-foreground">
                                                    {dayInTz(q.createdAt, filter.tz)}
                                                </TableCell>
                                                <TableCell className="align-top">
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-sm">{q.userName || 'Anonymous'}</span>
                                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                            <Mail className="w-3 h-3" /> {q.email}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="align-top">
                                                <div className="text-sm text-muted-foreground line-clamp-1" title={q.query}>
                                                    {q.query}
                                                </div>
                                                </TableCell>
                                                <TableCell className="align-top">
                                                    {q.status === 'replied' ? (
                                                        <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded whitespace-nowrap">Replied</span>
                                                    ) : q.status === 'resolved' ? (
                                                        <span className="text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded whitespace-nowrap">Resolved</span>
                                                    ) : (
                                                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded whitespace-nowrap">Open</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right align-top">
                                                     <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedContact(q)
                                                            setReplyModalOpen(true)
                                                        }}
                                                     >
                                                        Reply
                                                     </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                    {(hasNextContactQueries || isFetchingContactQueriesNext) && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-4">
                                                <Button 
                                                    variant="ghost" 
                                                    onClick={() => fetchContactQueries()} 
                                                    disabled={isFetchingContactQueriesNext}
                                                >
                                                    {isFetchingContactQueriesNext ? 'Loading...' : 'Load More'}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                             </Table>
                        </div>
                    </div>
                )
            default: return null
        }
    }

    return (
        <div className="min-h-screen bg-muted/5 dark:bg-background">
            <TopHeader user={user} title="Admin Analytics Report" />
            
            <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
                {/* Header Content */}
                <div className="flex flex-row items-center justify-between gap-4 px-3 md:px-0">
                     <Link href="/dashboard/analytics?tab=admin" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Admin Dashboard
                    </Link>
                </div>

                {/* Reply Contact Modal - Global for this view */}
                <NotifyUserModal
                    isOpen={replyModalOpen}
                    onClose={() => setReplyModalOpen(false)}
                    defaultEmail={selectedContact?.email}
                    onSent={() => refetchContactQueries()}
                    replyContext={selectedContact ? {
                        id: selectedContact.id,
                        name: selectedContact.userName,
                        query: selectedContact.query,
                        date: selectedContact.createdAt,
                        category: selectedContact.category
                    } : undefined}
                />

                {/* Main Content */}
                <div className="space-y-6 px-3 md:px-0 overflow-x-hidden">
                    {/* Filters Row: Category on left, Date + Export on right (desktop) */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
                        {/* Category Selector - Full width on mobile, auto on desktop */}
                        <div className="w-full md:w-[300px]">
                            <Select value={activeTab} onValueChange={handleTabChange}>
                                <SelectTrigger className="h-12 bg-card text-base font-medium border border-border/50 ring-0 focus:ring-0 focus:ring-offset-0 outline-none">
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {TABS.map(tab => (
                                        <SelectItem key={tab.key} value={tab.key}>
                                            <div className="flex items-center gap-3">
                                                <div className={cn("p-1.5 rounded-md", tab.bgColor)}>
                                                    <tab.icon className={cn("w-4 h-4", tab.color)} />
                                                </div>
                                                {tab.label}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        
                        {/* Filters + date range + Export Button - grouped on the right, wrapping on small screens */}
                        <div className="flex flex-row flex-wrap gap-3 items-center md:justify-end">
                            {/* Game Filter (Only for Game Stats tab) */}
                            {activeTab === 'gamers' && (
                                <div className="hidden md:block w-[180px]">
                                    <Select value={gameFilter} onValueChange={setGameFilter}>
                                        <SelectTrigger className="h-12 bg-card text-base font-medium border border-border/50 ring-0 focus:ring-0 focus:ring-offset-0 outline-none">
                                            <Gamepad2 className="w-4 h-4 mr-2 opacity-50" />
                                            <SelectValue placeholder="All Games" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Games</SelectItem>
                                            <SelectItem value="say-what-you-see">Say What You See</SelectItem>
                                            <SelectItem value="prompt-debugger">Prompt Debugger</SelectItem>
                                            <SelectItem value="daily-challenge">One Image Challenge</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            {/* Consent Action Filter (Only for Cookie Consent tab) */}
                            {activeTab === 'cookie_consents' && (
                                <div className="hidden md:block w-[180px]">
                                    <Select value={consentActionFilter} onValueChange={setConsentActionFilter}>
                                        <SelectTrigger className="h-12 bg-card text-base font-medium border border-border/50 ring-0 focus:ring-0 focus:ring-offset-0 outline-none">
                                            <ShieldCheck className="w-4 h-4 mr-2 opacity-50" />
                                            <SelectValue placeholder="All Decisions" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Decisions</SelectItem>
                                            <SelectItem value="accept_all">Accept All</SelectItem>
                                            <SelectItem value="reject_all">Reject All</SelectItem>
                                            <SelectItem value="custom">Custom</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            {/* Shared range control (the exact window is spelled out under this row) */}
                            <DateRangeControl showWindow={false} size="lg" />

                            {/* Export Button */}
                            {activeTab === 'bounties' ? (
                                <BountyExportButton subTab={bountySubTab} hasData={hasBountyData} />
                            ) : activeTab === 'orders' ? (
                                <ExportOrdersButton isAdmin={true} />
                            ) : activeTab === 'gamers' ? (
                                <GameStatsExportButton rows={gameRows} playerType={gamePlayerType} />
                            ) : activeTab === 'announcements' ? (
                                <AnnouncementExportButton />
                            ) : activeTab === 'email_campaigns' ? (
                                <EmailCampaignExportButton />
                            ) : activeTab === 'email_agent' ? (
                                <EmailAgentExportButton />
                            ) : activeTab === 'cookie_consents' ? (
                                <ConsentExportButton actionFilter={consentActionFilter} searchTerm={consentSearchTerm} />
                            ) : activeTab === 'search' ? (
                                <ServerExportButton dataset="searches" filePrefix="top_searches" />
                            ) : activeTab === 'coupons' ? (
                                <ServerExportButton dataset="coupons" filePrefix="coupon_redemptions" />
                            ) : (
                                <ExportAnalyticsButton type={activeTab} />
                            )}
                        </div>
                    </div>

                    {activeTab === 'models' && filter.range !== 'all' && (
                        <p className="-mt-2 text-xs text-amber-600 md:text-right" data-testid="models-lifetime-note">
                            Model usage is a lifetime counter and is not filtered by date.
                        </p>
                    )}
                    {/* The exact window every list and export below covers */}
                    <p className="-mt-2 text-xs text-muted-foreground md:text-right" data-testid="analytics-window" suppressHydrationWarning>
                        {windowText(filter)}
                    </p>

                    {renderMainContent()}
                </div>
            </div>
        </div>
    )
}
