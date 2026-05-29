'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Search, Archive, ArrowUpDown, Zap, FileText, Image, Users, DollarSign, TrendingUp, Cpu, Crown, Swords, GitFork, Terminal, GraduationCap, Calendar, ShoppingCart, Wallet, MessageSquare, Mail, Gamepad2 } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { useAnalyticsList } from '@/app/hooks/use-analytics'
import { AdminOrdersTable } from './AdminOrdersTable'
import { AdminPayoutsTable } from './AdminPayoutsTable'
import { SearchAnalyticsTable } from './SearchAnalyticsTable'
import TopHeader from "@/components/ui/topheader"
import { ExportAnalyticsButton } from './ExportAnalyticsButton'
import { ExportOrdersButton } from './ExportOrdersButton'
import { NotifyUserModal } from './NotifyUserModal'
import { AdminReferralTable } from './AdminReferralTable'
import { Flame, UserRound } from 'lucide-react'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const CLOUDFLARE_URL = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

function toNum(v: unknown): number { return typeof v === 'number' ? v : Number(v || 0) }

function normalizeGamePlayer(raw: any, isGuest: boolean) {
  return {
    id: String(raw?.userId || raw?.id || raw?.token || ''),
    name: raw?.username || raw?.name || (isGuest ? `Guest (${String(raw?.token || '').slice(0, 8)}…)` : 'Unknown'),
    profileImage: typeof raw?.profileImage === 'string' && raw.profileImage.startsWith('http') ? raw.profileImage : null,
    isGuest,
    totalGamesPlayed: toNum(raw?.totalGamesPlayed ?? raw?.playsUsed ?? 0),
    totalCoins: toNum(raw?.totalJoulsEarned ?? raw?.joulsEarned ?? raw?.totalCoins ?? 0),
    weeklyCoins: toNum(raw?.weeklyCoins ?? 0),
    currentStreak: toNum(raw?.currentStreak ?? 0),
    rank: raw?.rank || '—',
  }
}

function GameStatsInlineView({ range }: { range: string }) {
  const [rows, setRows] = useState<ReturnType<typeof normalizeGamePlayer>[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch(`${BACKEND_URL}/api/game/admin-analytics?page=1&limit=200&range=${range}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : {} as any)
      .then((data: any) => {
        if (cancelled) return
        const guests = Array.isArray(data?.guests?.docs) ? data.guests.docs.map((r: any) => normalizeGamePlayer(r, true)) : []
        const loggedIn = Array.isArray(data?.loggedIn?.docs) ? data.loggedIn.docs.map((r: any) => normalizeGamePlayer(r, false)) : []
        setRows([...guests, ...loggedIn].sort((a, b) => b.totalCoins - a.totalCoins))
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [range])

  if (loading) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-muted" />
            <div className="h-4 flex-1 bg-muted rounded" />
            <div className="h-4 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return <div className="py-16 text-center text-muted-foreground text-sm">No game data yet</div>
  }

  return (
    <div className="overflow-x-auto">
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
          {rows.map((row, idx) => (
            <tr key={row.id || idx} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground/50 w-6 text-xs font-mono">#{idx + 1}</span>
                  {row.isGuest ? (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center flex-shrink-0">
                      <UserRound className="w-4 h-4 text-white" />
                    </div>
                  ) : row.profileImage ? (
                    <img src={row.profileImage} alt={row.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary ring-1 ring-primary/30">
                      {row.name.charAt(0).toUpperCase()}
                    </div>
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
      <div className="text-xs text-muted-foreground text-center py-3">Showing {rows.length} players</div>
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
}

type TabKey = 'purchasers' | 'spenders' | 'creators' | 'gamers' | 'assets' | 'apps' | 'battles' | 'remixes' | 'community_earners' | 'search' | 'models' | 'prompts' | 'courses' | 'workshops' | 'blogs' | 'orders' | 'payouts' | 'referrers' | 'referral_details' | 'contact_queries'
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
                                                ) : item.avatar ? ( // User Avatar
                                                     // If item.avatar is object with url or string url
                                                     <img src={typeof item.avatar === 'string' ? item.avatar : item.avatar?.url || getInitials(item.name)} alt="" className="w-7 h-7 md:w-8 md:h-8 rounded-full object-cover flex-shrink-0" />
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



export const AdminAnalyticsDetailView = ({ viewId, user }: { viewId: string; user?: any }) => {
    const router = useRouter()
    const searchParams = useSearchParams()
    
    // Default Tab Logic
    const defaultTab = (VIEW_ID_TO_TAB[viewId] || 'purchasers') as TabKey
    const [activeTab, setActiveTab] = useState<TabKey>(defaultTab)
    
    // Date Range State - Read from URL query params, default to Last 30 Days
    const initialRange = searchParams.get('range') || '30d'
    const [dateRange, setDateRange] = useState<string>(initialRange)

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
    const { data: purchasersData, fetchNextPage: fetchPurchasers, hasNextPage: hasNextPurchasers, isLoading: purchasersLoading, isFetchingNextPage: isFetchingPurchasersNext } = useAnalyticsList('purchasers', 20, { enabled: activeTab === 'purchasers', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: spendersData, fetchNextPage: fetchSpenders, hasNextPage: hasNextSpenders, isLoading: spendersLoading, isFetchingNextPage: isFetchingSpendersNext } = useAnalyticsList('spenders', 20, { enabled: activeTab === 'spenders', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: creatorsData, fetchNextPage: fetchCreators, hasNextPage: hasNextCreators, isLoading: creatorsLoading, isFetchingNextPage: isFetchingCreatorsNext } = useAnalyticsList('creators', 20, { enabled: activeTab === 'creators', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: gamersData, fetchNextPage: fetchGamers, hasNextPage: hasNextGamers, isLoading: gamersLoading, isFetchingNextPage: isFetchingGamersNext } = useAnalyticsList('gamers', 20, { enabled: activeTab === 'gamers', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: referrersData, fetchNextPage: fetchReferrers, hasNextPage: hasNextReferrers, isLoading: referrersLoading, isFetchingNextPage: isFetchingReferrersNext } = useAnalyticsList('referrers', 20, { enabled: activeTab === 'referrers', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: assetsData, fetchNextPage: fetchAssets, hasNextPage: hasNextAssets, isLoading: assetsLoading, isFetchingNextPage: isFetchingAssetsNext } = useAnalyticsList('assets', 20, { enabled: activeTab === 'assets', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: appsData, fetchNextPage: fetchApps, hasNextPage: hasNextApps, isLoading: appsLoading, isFetchingNextPage: isFetchingAppsNext } = useAnalyticsList('apps', 20, { enabled: activeTab === 'apps', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: battlesData, fetchNextPage: fetchBattles, hasNextPage: hasNextBattles, isLoading: battlesLoading, isFetchingNextPage: isFetchingBattlesNext } = useAnalyticsList('battles', 20, { enabled: activeTab === 'battles', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: remixesData, fetchNextPage: fetchRemixes, hasNextPage: hasNextRemixes, isLoading: remixesLoading, isFetchingNextPage: isFetchingRemixesNext } = useAnalyticsList('remixes', 20, { enabled: activeTab === 'remixes', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: communityEarnersData, fetchNextPage: fetchCommunityEarners, hasNextPage: hasNextCommunityEarners, isLoading: communityEarnersLoading, isFetchingNextPage: isFetchingCommunityEarnersNext } = useAnalyticsList('community_earners', 20, { enabled: activeTab === 'community_earners', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: modelsData, fetchNextPage: fetchModels, hasNextPage: hasNextModels, isLoading: modelsLoading, isFetchingNextPage: isFetchingModelsNext } = useAnalyticsList('models', 20, { enabled: activeTab === 'models', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: searchData, fetchNextPage: fetchSearch, hasNextPage: hasNextSearch, isLoading: searchLoading, isFetchingNextPage: isFetchingSearchNext } = useAnalyticsList('search', 20, { enabled: activeTab === 'search', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: promptsData, fetchNextPage: fetchPrompts, hasNextPage: hasNextPrompts, isLoading: promptsLoading, isFetchingNextPage: isFetchingPromptsNext } = useAnalyticsList('prompts', 20, { enabled: activeTab === 'prompts', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: coursesData, fetchNextPage: fetchCourses, hasNextPage: hasNextCourses, isLoading: coursesLoading, isFetchingNextPage: isFetchingCoursesNext } = useAnalyticsList('courses', 20, { enabled: activeTab === 'courses', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: workshopsData, fetchNextPage: fetchWorkshops, hasNextPage: hasNextWorkshops, isLoading: workshopsLoading, isFetchingNextPage: isFetchingWorkshopsNext } = useAnalyticsList('workshops', 20, { enabled: activeTab === 'workshops', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: blogsData, fetchNextPage: fetchBlogs, hasNextPage: hasNextBlogs, isLoading: blogsLoading, isFetchingNextPage: isFetchingBlogsNext } = useAnalyticsList('blogs', 20, { enabled: activeTab === 'blogs', mode: 'admin', range: dateRange, sort: backendSort })
    const { data: contactQueriesData, fetchNextPage: fetchContactQueries, hasNextPage: hasNextContactQueries, isLoading: contactQueriesLoading, isFetchingNextPage: isFetchingContactQueriesNext } = useAnalyticsList('contact_queries', 20, { enabled: activeTab === 'contact_queries', mode: 'admin', range: dateRange })


    useEffect(() => {
        if (VIEW_ID_TO_TAB[viewId]) {
            setActiveTab(VIEW_ID_TO_TAB[viewId] as TabKey)
        }
    }, [viewId])

    const handleTabChange = (key: string) => {
        const view = Object.entries(VIEW_ID_TO_TAB).find(([k, v]) => v === key)?.[0] || 'top-purchasers'
        router.push(`/dashboard/analytics/admin/view/${view}?range=${dateRange}`)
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
                return <GameStatsInlineView range={dateRange} />
            case 'referrers': 
                return <AdminPerformanceList data={referrersData?.pages.flatMap(p => p.docs) || []} type="referrers" onLoadMore={fetchReferrers} hasMore={hasNextReferrers} isLoading={referrersLoading} isFetchingNextPage={isFetchingReferrersNext} {...commonProps} />
            case 'referral_details':
                return <AdminReferralTable dateRange={dateRange} />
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
                return <SearchAnalyticsTable dateRange={dateRange} isWidget={false} />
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
                                                <TableCell><Skeleton className="h-8 w-16 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : (!queries || queries.length === 0) ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-64 text-center text-muted-foreground">
                                                No inquiries found for this period.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        queries.map((q: any) => (
                                            <TableRow key={q.id}>
                                                <TableCell className="align-top whitespace-nowrap text-sm text-muted-foreground">
                                                    {new Date(q.createdAt).toLocaleDateString()}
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
                                            <TableCell colSpan={4} className="text-center py-4">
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
                    replyContext={selectedContact ? {
                        name: selectedContact.userName,
                        query: selectedContact.query,
                        date: selectedContact.createdAt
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
                        
                        {/* Date Range + Export Button - Grouped on right */}
                        <div className="flex flex-row gap-3 items-center">
                            {/* Date Range Selector */}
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
                                        <SelectItem value="365d">Last 365 Days</SelectItem>
                                        <SelectItem value="all">All Time</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Export Button */}
                            {activeTab === 'orders' ? (
                                <ExportOrdersButton dateRange={dateRange} isAdmin={true} />
                            ) : activeTab !== 'search' ? (
                                <ExportAnalyticsButton type={activeTab} dateRange={dateRange} />
                            ) : null}
                        </div>
                    </div>

                    {renderMainContent()}
                </div>
            </div>
        </div>
    )
}
