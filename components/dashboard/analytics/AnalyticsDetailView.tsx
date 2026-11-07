'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { ArrowLeft, Search, Filter, Download, ChevronDown, ArrowUpDown, Zap, FileText, Image, BarChart3, Trophy, History, DollarSign, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu"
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
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { CONVERSION_HELP, ItemFlags, formatConversion } from './CreatorPerformance'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Info } from 'lucide-react'
import { TransactionsTable } from './TransactionsTable'
import { BountyPerformanceTable } from './BountyAnalytics'
import { OrderHistoryTable } from './OrderHistoryTable'
import TopHeader from "@/components/ui/topheader"
import dynamic from 'next/dynamic'

const ExportTransactionsButton = dynamic(() => import('./ExportTransactionsButton').then(mod => mod.ExportTransactionsButton), { ssr: false })
const ExportOrdersButton = dynamic(() => import('./ExportOrdersButton').then(mod => mod.ExportOrdersButton), { ssr: false })

// Map view IDs to internal tab keys
const VIEW_ID_TO_TAB: Record<string, string> = {
    'my-apps': 'apps',
    'my-prompts': 'prompts',
    'my-assets': 'assets',
    'my-blogs': 'blogs',
    'my-battles': 'battles',
    'my-history': 'history',
    'my-transactions': 'history', // Support legacy
    'my-purchases': 'purchases',
    'my-bounties': 'bounties',
    'my-referrers': 'referrers', // what the category selector navigates to
    'top-referrers': 'referrers'
}

type TabKey = 'apps' | 'prompts' | 'assets' | 'blogs' | 'battles' | 'referrers' | 'history' | 'purchases' | 'bounties'
type SortKey = 'earnings' | 'views' | 'salesCount' | 'name' | 'wins' | 'remixes' | 'battles' | 'referredCount' | 'conversionRate'
type SortConfig = { key: SortKey; direction: 'asc' | 'desc' }

const TABS = [
    { key: 'apps', label: 'Top Apps', icon: Zap, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
    { key: 'prompts', label: 'Top Prompts', icon: FileText, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
    { key: 'assets', label: 'Top Assets', icon: Image, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
    { key: 'blogs', label: 'Blogs', icon: BarChart3, color: 'text-pink-500', bgColor: 'bg-pink-500/10' },
    { key: 'battles', label: 'Remix & Battles', icon: Trophy, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
    { key: 'referrers', label: 'My Referrals', icon: CheckCircle2, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
    { key: 'bounties', label: 'My Bounties', icon: DollarSign, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
    { key: 'history', label: 'Joule Transactions', icon: History, color: 'text-slate-500', bgColor: 'bg-slate-500/10' },
]

// --- Sub-Component for Performance Lists to isolate hooks ---
const PerformanceList = ({ 
    data, 
    type,
    onLoadMore,
    hasMore,
    isLoading,
    isFetchingNextPage,
    sortConfig,
    onSortChange,
    searchTerm,
    onSearchChange,
    isError,
    onRetry,
}: {
    data: any[],
    type: string,
    onLoadMore?: () => void,
    hasMore?: boolean,
    isLoading?: boolean
    isFetchingNextPage?: boolean
    // Sort and search are owned by the parent and sent to the server, which sorts / filters the
    // FULL list before paginating (the loaded rows are only re-sorted locally for instant feedback).
    sortConfig: SortConfig
    onSortChange: (next: SortConfig) => void
    searchTerm: string
    onSearchChange: (v: string) => void
    // A failed request must not look like an empty list.
    isError?: boolean
    onRetry?: () => void
}) => {
    
    // Refs
    const observerTarget = useRef<HTMLDivElement>(null)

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
        onSortChange({
            key,
            direction: sortConfig.key === key && sortConfig.direction === 'desc' ? 'asc' : 'desc'
        })
    }

    const filteredData = useMemo(() => {
        if (!data) return []
        return data.filter(item => {
            // `item?.` — a row from an older backend (no type=referrers branch) can be missing entirely.
            const matchesSearch = item?.title?.toLowerCase().includes(searchTerm.toLowerCase()) || false
            return matchesSearch
        }).sort((a, b) => { // Same order the server used; keeps the loaded rows stable while refetching
            let aVal = a[sortConfig.key]
            let bVal = b[sortConfig.key]

            if (sortConfig.key === 'wins') {
                aVal = a.battleMetrics?.wins || 0
                bVal = b.battleMetrics?.wins || 0
            } else if (sortConfig.key === 'remixes') {
                aVal = a.battleMetrics?.remixes || 0
                bVal = b.battleMetrics?.remixes || 0
            } else if (sortConfig.key === 'battles') {
                aVal = a.battleMetrics?.battles || 0
                bVal = b.battleMetrics?.battles || 0
            }

            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
            }
            return sortConfig.direction === 'asc' ? (aVal || 0) - (bVal || 0) : (bVal || 0) - (aVal || 0)
        })
    }, [data, searchTerm, sortConfig])

    return (
        <div className="space-y-4">
            {/* Header / Filter Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <h3 className="text-lg font-semibold capitalize">
                    {type === 'app' ? 'Top Apps' : type === 'prompt' ? 'Top Prompts' : type === 'asset' ? 'Top Assets' : type === 'blog' ? 'Top Blogs' : type === 'referrer' ? 'My Referrals' : 'Battle Performance'}
                </h3>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                    {/* Search */}
                    <div className="relative w-full sm:w-60">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search records..." 
                            className="pl-9 h-9 text-sm"
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                    {/* Add Filter buttons or Time Range if needed here */}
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
                            {type === 'battle' ? (
                                <>
                                    <TableHead className="text-right">
                                        <Button variant="ghost" onClick={() => handleSort('battles')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                            Battles (lifetime)
                                            {sortConfig.key === 'battles' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                        </Button>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <Button variant="ghost" onClick={() => handleSort('wins')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                            Wins (lifetime)
                                            {sortConfig.key === 'wins' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                        </Button>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <Button variant="ghost" onClick={() => handleSort('remixes')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                            Remixes (lifetime)
                                            {sortConfig.key === 'remixes' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                        </Button>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <Button variant="ghost" onClick={() => handleSort('earnings')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                            Earnings 
                                            {sortConfig.key === 'earnings' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                        </Button>
                                    </TableHead>
                                </>
                            ) : type === 'referrer' ? (
                                <>
                                    <TableHead className="text-right">
                                        <Button variant="ghost" onClick={() => handleSort('referredCount')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                            Rewards
                                            {sortConfig.key === 'referredCount' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                        </Button>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <Button variant="ghost" onClick={() => handleSort('earnings')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                            Earnings 
                                            {sortConfig.key === 'earnings' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                        </Button>
                                    </TableHead>
                                </>
                            ) : (
                                <>
                                    {type !== 'prompt' && (
                                        <TableHead className="text-right">
                                            <Button variant="ghost" onClick={() => handleSort('views')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                                Views 
                                                {sortConfig.key === 'views' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                            </Button>
                                        </TableHead>
                                    )}
                                    {type === 'prompt' && (
                                        <TableHead className="text-right">
                                            Price
                                        </TableHead>
                                    )}

                                    {type !== 'blog' && (
                                        <>
                                            {type !== 'prompt' && (
                                                <TableHead className="text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button variant="ghost" onClick={() => handleSort('conversionRate')} className="flex items-center justify-end p-0 hover:bg-transparent font-medium group">
                                                            Conv. Rate
                                                            {sortConfig.key === 'conversionRate' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                                        </Button>
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                                                <TooltipContent className="max-w-xs">{CONVERSION_HELP}</TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </div>
                                                </TableHead>
                                            )}
                                            <TableHead className="text-right">
                                                <Button variant="ghost" onClick={() => handleSort('salesCount')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                                    {type === 'app' ? 'Paid runs' : 'Sales'} 
                                                    {sortConfig.key === 'salesCount' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                                </Button>
                                            </TableHead>
                                            <TableHead className="text-right">
                                                <Button variant="ghost" onClick={() => handleSort('earnings')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium group">
                                                    Earnings 
                                                    {sortConfig.key === 'earnings' ? <ArrowUpDown className="w-3 h-3 ml-1 text-primary" /> : <ArrowUpDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-50" />}
                                                </Button>
                                            </TableHead>
                                        </>
                                    )}
                                </>
                            )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Skeleton className="w-6 h-4 rounded-full bg-slate-200 dark:bg-slate-700" />
                                            <Skeleton className="w-10 h-10 rounded-md bg-slate-200 dark:bg-slate-700" />
                                            <Skeleton className="h-4 w-[200px] bg-slate-200 dark:bg-slate-700" />
                                        </div>
                                    </TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    {type === 'battle' ? (
                                        <>
                                            <TableCell><Skeleton className="h-4 w-12 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-12 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                        </>
                                    ) : type !== 'blog' && (
                                        <>
                                    {type !== 'prompt' && <TableCell><Skeleton className="h-4 w-12 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>}
                                            {/* Price Skeleton if needed, or just align */}
                                            {type === 'prompt' && <TableCell><Skeleton className="h-4 w-12 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>}
                                            {type !== 'blog' && type !== 'prompt' && <TableCell><Skeleton className="h-4 w-12 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>}
                                            <TableCell><Skeleton className="h-4 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                        </>
                                    )}
                                </TableRow>
                            ))
                        ) : isError && (!filteredData || filteredData.length === 0) ? (
                            <TableRow>
                                <TableCell colSpan={type === 'blog' ? 3 : 6} className="h-64 text-center text-muted-foreground">
                                    <div className="flex flex-col items-center gap-2">
                                        <p>Could not load this list.</p>
                                        {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Retry</Button>}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (!filteredData || filteredData.length === 0) ? (
                            <TableRow>
                                <TableCell colSpan={type === 'blog' ? 3 : 6} className="h-64 text-center text-muted-foreground">
                                    <div className="flex flex-col items-center gap-2">
                                        <Search className="w-8 h-8 opacity-20" />
                                        <p>No records found matching your filters.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                                {filteredData.map((item: any, idx: number) => (
                                    <TableRow key={item.id || idx}>
                                        <TableCell className="font-medium max-w-[300px]" title={item.title}>
                                            <div className="flex items-center gap-3">
                                                <span className="text-muted-foreground/50 w-6 text-xs font-mono">#{idx + 1}</span>
                                                {item.thumbnail && (
                                                    <img 
                                                        src={item.thumbnail} 
                                                        alt="" 
                                                        className="w-10 h-10 rounded-md object-cover flex-shrink-0"
                                                    />
                                                )}
                                                <span className="truncate">{item.title}</span>
                                                <ItemFlags item={item} />
                                            </div>
                                        </TableCell>
                                        {type === 'battle' ? (
                                            <>

                                                <TableCell className="text-right text-muted-foreground font-mono text-xs">
                                                    {item.battleMetrics?.battles?.toLocaleString() || 0}
                                                </TableCell>
                                                <TableCell className="text-right text-muted-foreground font-mono text-xs">
                                                    {item.battleMetrics?.wins?.toLocaleString() || 0}
                                                </TableCell>
                                                <TableCell className="text-right text-muted-foreground font-mono text-xs">
                                                    {item.battleMetrics?.remixes?.toLocaleString() || 0}
                                                </TableCell>
                                                <TableCell className="text-right font-medium text-green-600 dark:text-green-400">
                                                    <div className="flex items-center justify-end gap-1">
                                                        {item.earnings?.toLocaleString()} 
                                                        <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                    </div>
                                                </TableCell>
                                            </>
                                        ) : type === 'referrer' ? (
                                            <>
                                                <TableCell className="text-right font-mono text-sm">{item.referredCount}</TableCell>
                                                <TableCell className="text-right font-medium text-green-600 dark:text-green-400">
                                                    <div className="flex items-center justify-end gap-1">
                                                        {item.earnings?.toLocaleString()} 
                                                        <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                    </div>
                                                </TableCell>
                                            </>
                                        ) : (
                                            <>
                                                {type !== 'prompt' && (
                                                    <TableCell className="text-right text-muted-foreground font-mono text-xs">
                                                        {item.views?.toLocaleString() || 0}
                                                    </TableCell>
                                                )}
                                                {type === 'prompt' && (
                                                    <TableCell className="text-right text-muted-foreground font-mono text-xs">
                                                         <div className="flex items-center justify-end gap-1">
                                                            {item.price || 0}
                                                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" alt="J" />
                                                        </div>
                                                    </TableCell>
                                                )}

                                                {type !== 'blog' && type !== 'prompt' && <TableCell className="text-right text-muted-foreground font-mono text-xs" title={type === 'app' && item.runsPerViewer != null ? `${item.runsPerViewer} runs per unique viewer` : undefined}>{formatConversion(item.conversionRate, item.conversionIsMinimum)}</TableCell>}

                                                {type !== 'blog' && <TableCell className="text-right font-mono text-sm">{item.salesCount}</TableCell>}

                                                {type !== 'blog' && (
                                                    <TableCell className="text-right font-medium text-green-600 dark:text-green-400">
                                                        <div className="flex items-center justify-end gap-1">
                                                            {item.earnings?.toLocaleString()} 
                                                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                        </div>
                                                    </TableCell>
                                                )}
                                            </>
                                        )}
                                    </TableRow>
                                ))}
                                {(hasMore || isFetchingNextPage) && (
                                    <TableRow>
                                        <TableCell colSpan={type === 'blog' ? 3 : 6} className="h-12">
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

import { useAnalyticsList, useAnalyticsFilter, fetchAllPages } from '@/app/hooks/use-analytics'
import axios from 'axios'
import { downloadCsv, toCsv, type CsvValue } from '@/lib/csv'

/** Server list type for each creator tab with a performance list. */
const LIST_TYPE: Partial<Record<TabKey, string>> = { apps: 'apps', prompts: 'prompts', assets: 'assets', blogs: 'blogs', battles: 'battles', referrers: 'referrers' }

export const AnalyticsDetailView = ({ viewId, user, initialRange = 'all', initialTz, initialFrom, initialTo }: { viewId: string; user?: any, initialRange?: string, initialTz?: string, initialFrom?: string, initialTo?: string }) => {
    const router = useRouter()
    const filter = useAnalyticsFilter()

    // Default Tab Logic
    const defaultTab = (VIEW_ID_TO_TAB[viewId] || 'apps') as TabKey
    const [activeTab, setActiveTab] = useState<TabKey>(defaultTab)
    // Starts on the window the overview linked here with (when it is one of this select's presets).
    type BountyRange = '7d' | '30d' | '90d' | '365d' | 'all'
    const [bountyDateRange, setBountyDateRange] = useState<BountyRange>(() =>
        ((['7d', '30d', '90d', '365d', 'all'] as string[]).includes(initialRange) ? initialRange : 'all') as BountyRange)
    const [bountyExportFn, setBountyExportFn] = useState<(() => void) | null>(null)
    const [isExporting, setIsExporting] = useState(false)

    // Sort + search are applied by the server over the FULL list (not just the loaded pages).
    const defaultSort = (tab: TabKey): SortConfig => ({ key: tab === 'blogs' ? 'views' : 'earnings', direction: 'desc' })
    // Kept per tab, so switching category starts from that tab's default order and an empty search.
    const [sortByTab, setSortByTab] = useState<Partial<Record<TabKey, SortConfig>>>({})
    const [searchByTab, setSearchByTab] = useState<Partial<Record<TabKey, string>>>({})
    const sortConfig = sortByTab[activeTab] ?? defaultSort(activeTab)
    const setSortConfig = (next: SortConfig) => setSortByTab((m) => ({ ...m, [activeTab]: next }))
    const searchTerm = searchByTab[activeTab] ?? ''
    const setSearchTerm = (v: string) => setSearchByTab((m) => ({ ...m, [activeTab]: v }))
    // Debounced PER TAB: a term typed on one tab is never sent (not even for 300ms) with another tab's list.
    const [debouncedByTab, setDebouncedByTab] = useState<Partial<Record<TabKey, string>>>({})
    useEffect(() => {
        const tab = activeTab
        const term = searchTerm.trim()
        const t = setTimeout(() => setDebouncedByTab((m) => ((m[tab] ?? '') === term ? m : { ...m, [tab]: term })), 300)
        return () => clearTimeout(t)
    }, [searchTerm, activeTab])

    // Same window as the overview that linked here (range + zone, from/to for custom ranges).
    const tz = initialTz || filter.tz
    const listOpts = (tab: TabKey) => {
        const sort = sortByTab[tab] ?? defaultSort(tab)
        return {
            enabled: activeTab === tab,
            range: initialRange,
            tz,
            from: initialFrom,
            to: initialTo,
            sort: sort.key,
            dir: sort.direction,
            search: debouncedByTab[tab] ?? '',
        }
    }

    // Separate Data Fetching for Tabs (Optimized)
    const appsQ = useAnalyticsList('apps', 10, listOpts('apps'))
    const promptsQ = useAnalyticsList('prompts', 10, listOpts('prompts'))
    const assetsQ = useAnalyticsList('assets', 10, listOpts('assets'))
    const blogsQ = useAnalyticsList('blogs', 10, listOpts('blogs'))
    const battlesQ = useAnalyticsList('battles', 10, listOpts('battles'))
    const referrersQ = useAnalyticsList('referrers', 10, listOpts('referrers'))
    const { data: appsData, fetchNextPage: fetchApps, hasNextPage: hasNextApps, isPending: appsLoading, isFetchingNextPage: isFetchingAppsNext } = appsQ
    const { data: promptsData, fetchNextPage: fetchPrompts, hasNextPage: hasNextPrompts, isPending: promptsLoading, isFetchingNextPage: isFetchingPromptsNext } = promptsQ
    const { data: assetsData, fetchNextPage: fetchAssets, hasNextPage: hasNextAssets, isPending: assetsLoading, isFetchingNextPage: isFetchingAssetsNext } = assetsQ
    const { data: blogsData, fetchNextPage: fetchBlogs, hasNextPage: hasNextBlogs, isPending: blogsLoading, isFetchingNextPage: isFetchingBlogsNext } = blogsQ
    const { data: battlesData, fetchNextPage: fetchBattles, hasNextPage: hasNextBattles, isPending: battlesLoading, isFetchingNextPage: isFetchingBattlesNext } = battlesQ
    const { data: referrersData, fetchNextPage: fetchReferrers, hasNextPage: hasNextReferrers, isPending: referrersLoading, isFetchingNextPage: isFetchingReferrersNext } = referrersQ
    const listProps = { sortConfig, onSortChange: setSortConfig, searchTerm, onSearchChange: setSearchTerm }
    const errorProps = (q: { isError: boolean; refetch: () => unknown }) => ({ isError: q.isError, onRetry: () => { q.refetch() } })

    useEffect(() => {
        if (VIEW_ID_TO_TAB[viewId]) {
            setActiveTab(VIEW_ID_TO_TAB[viewId] as TabKey)
        }
    }, [viewId])

    const handleTabChange = (key: string) => {
        const q = new URLSearchParams({ range: initialRange, ...(initialTz ? { tz: initialTz } : {}), ...(initialFrom && initialTo ? { from: initialFrom, to: initialTo } : {}) })
        router.push(`/dashboard/analytics/view/my-${key}?${q.toString()}`)
    }

    const renderMainContent = () => {
        switch (activeTab) {
            case 'apps': 
                return <PerformanceList 
                    {...listProps}
                    {...errorProps(appsQ)}
                    data={appsData?.pages.flatMap(p => p?.docs ?? []) || []} 
                    type="app" 
                    onLoadMore={fetchApps} 
                    hasMore={hasNextApps} 
                    isLoading={appsLoading}
                    isFetchingNextPage={isFetchingAppsNext}
                />
            case 'prompts': 
                return <PerformanceList 
                    {...listProps}
                    {...errorProps(promptsQ)}
                    data={promptsData?.pages.flatMap(p => p?.docs ?? []) || []} 
                    type="prompt" 
                    onLoadMore={fetchPrompts} 
                    hasMore={hasNextPrompts} 
                    isLoading={promptsLoading}
                    isFetchingNextPage={isFetchingPromptsNext} 
                />
            case 'assets': 
                return <PerformanceList 
                    {...listProps}
                    {...errorProps(assetsQ)}
                    data={assetsData?.pages.flatMap(p => p?.docs ?? []) || []} 
                    type="asset" 
                    onLoadMore={fetchAssets} 
                    hasMore={hasNextAssets} 
                    isLoading={assetsLoading}
                    isFetchingNextPage={isFetchingAssetsNext}
                />
            case 'blogs': 
                return <PerformanceList 
                    {...listProps}
                    {...errorProps(blogsQ)}
                    data={blogsData?.pages.flatMap(p => p?.docs ?? []) || []} 
                    type="blog" 
                    onLoadMore={fetchBlogs} 
                    hasMore={hasNextBlogs} 
                    isLoading={blogsLoading}
                    isFetchingNextPage={isFetchingBlogsNext}
                />
            case 'battles': 
                return <PerformanceList 
                    {...listProps}
                    {...errorProps(battlesQ)}
                    data={battlesData?.pages.flatMap(p => p?.docs ?? []) || []} 
                    type="battle" 
                    onLoadMore={fetchBattles} 
                    hasMore={hasNextBattles} 
                    isLoading={battlesLoading}
                    isFetchingNextPage={isFetchingBattlesNext}
                />
            case 'referrers': 
                return <PerformanceList 
                    {...listProps}
                    {...errorProps(referrersQ)}
                    data={referrersData?.pages.flatMap(p => p?.docs ?? []) || []} 
                    type="referrer" 
                    onLoadMore={fetchReferrers} 
                    hasMore={hasNextReferrers} 
                    isLoading={referrersLoading}
                    isFetchingNextPage={isFetchingReferrersNext}
                />
            case 'bounties': return <BountyPerformanceTable userId={user?.id} isDetailView dateRange={bountyDateRange} tz={tz} onExportReady={(fn) => setBountyExportFn(() => fn)} />
            case 'history': return <TransactionsTable />
            case 'purchases':
                return <OrderHistoryTable />
            default: return null
        }
    }

    // Helper to get current data for export
    const getActiveData = () => {
        switch (activeTab) {
            case 'apps': return { data: appsData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'top-apps' }
            case 'prompts': return { data: promptsData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'top-prompts' }
            case 'assets': return { data: assetsData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'top-assets' }
            case 'blogs': return { data: blogsData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'top-blogs' }
            case 'assets': return { data: assetsData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'top-assets' }
            case 'blogs': return { data: blogsData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'top-blogs' }
            case 'battles': return { data: battlesData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'battle-remix-performance' }
            case 'referrers': return { data: referrersData?.pages.flatMap(p => p?.docs ?? []) || [], filename: 'top-referrers' }
            default: return { data: null, filename: '' }
        }
    }


    // Export Report: EVERY row of the list (paged from the server, 100 per page, until hasNextPage is false), in the
    // order and search currently applied, through the CSV formula-injection guard. Window + zone go in the filename.
    const handleExportStats = async () => {
        const { filename } = getActiveData()
        const listType = LIST_TYPE[activeTab]
        if (!listType || !filename) return
        setIsExporting(true)
        try {
            const sort = sortByTab[activeTab] ?? defaultSort(activeTab)
            const params = {
                type: listType,
                limit: 100,
                range: initialRange,
                tz,
                ...(initialRange === 'custom' && initialFrom && initialTo ? { from: initialFrom, to: initialTo } : {}),
                sort: sort.key,
                dir: sort.direction,
                search: debouncedByTab[activeTab] || undefined,
            }
            const all = await fetchAllPages(
                async (page) => (await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/analytics/dashboard`, { params: { ...params, page }, withCredentials: true })).data,
                (res) => res?.docs,
                (res) => !!res?.hasNextPage,
            )
            const data = all.docs
            if (!data.length) {
                toast.info('Nothing to export for this window.')
                return
            }
            if (all.capped) toast.warning('The export hit its page limit: the file does not contain every row.')

            const isBlog = activeTab === 'blogs'
            const isReferrer = activeTab === 'referrers'
            const isBattle = activeTab === 'battles'
            const headers = isBlog
                ? ['Name', 'Views', 'Unique viewers']
                : isReferrer
                    ? ['Name', 'Rewards', 'Earnings']
                    : isBattle
                        ? ['Name', 'Rewards', 'Earnings', 'Battles (lifetime)', 'Wins (lifetime)', 'Remixes (lifetime)']
                        : ['Name', 'Views', 'Unique viewers', 'Sales/Paid runs', 'Unique buyers', 'Earnings', 'Conversion Rate (%)']
            const rows: CsvValue[][] = data.map((item: any) => {
                const name = item?.title || 'Untitled'
                if (isBlog) return [name, item.views || 0, item.uniqueViewers || 0]
                if (isReferrer) return [name, item.referredCount || 0, item.earnings || 0]
                if (isBattle) return [name, item.salesCount || 0, item.earnings || 0, item.battleMetrics?.battles || 0, item.battleMetrics?.wins || 0, item.battleMetrics?.remixes || 0]
                return [name, item.views || 0, item.uniqueViewers || 0, item.salesCount || 0, item.uniqueBuyers ?? '', item.earnings || 0, item.conversionRate == null ? '' : `${item.conversionIsMinimum ? '>=' : ''}${item.conversionRate}`]
            })
            const windowTag = initialRange === 'custom' && initialFrom && initialTo ? `${initialFrom}_to_${initialTo}` : initialRange
            downloadCsv(`${filename}_${windowTag}_${String(tz).replace(/\//g, '-')}.csv`, toCsv(headers, rows))
        } catch (error) {
            console.error('Export failed', error)
            toast.error('Export failed. Please try again.')
        } finally {
            setIsExporting(false)
        }
    }

    // Import ExportTransactionsButton dynamically or expecting it imported at top
    // Also import ExportOrdersButton
    const hasData = getActiveData().data?.length > 0

    return (
        <div className="min-h-screen bg-muted/5 dark:bg-background">
            <TopHeader user={user} title="Detailed Reports" />
            
            <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
                {/* Header Content */}
                <div className="flex flex-row items-center justify-between gap-4  px-3 md:px-0">
                     <Link href="/dashboard/analytics" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                    </Link>
                    
                    <div className="flex">
                        {activeTab === 'history' ? (
                             <ExportTransactionsButton dateRange="all" userId={user?.id} />
                        ) : activeTab === 'purchases' ? (
                             <ExportOrdersButton dateRange="all" />
                        ) : activeTab === 'bounties' ? (
                            <div className="flex items-center gap-2">
                                {/* Date range filter */}
                                <Select value={bountyDateRange} onValueChange={(v) => setBountyDateRange(v as typeof bountyDateRange)}>
                                    <SelectTrigger className="h-9 w-[130px] text-sm border border-border bg-card">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Time</SelectItem>
                                        <SelectItem value="7d">Last 7 days</SelectItem>
                                        <SelectItem value="30d">Last 30 days</SelectItem>
                                        <SelectItem value="90d">Last 90 days</SelectItem>
                                        <SelectItem value="365d">Last year</SelectItem>
                                    </SelectContent>
                                </Select>
                                {/* Export button — function is provided by BountyPerformanceTable via callback */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => bountyExportFn?.()}
                                    disabled={!bountyExportFn}
                                    className="h-9 gap-1.5 text-sm"
                                >
                                    <Download className="w-4 h-4" /> Export
                                </Button>
                            </div>
                        ) : (
                            <Button variant="outline" onClick={handleExportStats} disabled={!hasData || isExporting}>
                                <Download className="w-4 h-4 mr-2" />
                                Export Report
                            </Button>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="space-y-6 px-3 md:px-0 overflow-x-hidden">
                    {/* Global Category Selector */}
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

                    {renderMainContent()}
                </div>
            </div>
        </div>
    )
}
