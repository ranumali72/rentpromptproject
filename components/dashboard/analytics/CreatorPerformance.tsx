'use client'

import { useEffect, useMemo, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShoppingCart, Zap, Trophy, ArrowRight, Image, FileText, Gift, Box, BarChart3, CheckCircle2, Clock, XCircle, Info, Activity, Gamepad2 } from 'lucide-react'
import Link from 'next/link'
import { BountyPerformanceTable } from './BountyAnalytics'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton"
import { InventoryCard } from '@/components/ui/dashboard/InventoryCard'
import { fetchMyGameStats } from '@/services/game/gameService'
import { fetchMyPromptDebuggerStats } from '@/services/game/promptDebuggerService'

interface PerformanceItem {
    id: string
    title: string
    earnings: number
    salesCount: number
    views?: number
    uniqueViewers?: number
    uniqueBuyers?: number
    /** Unique buyers (apps: unique runners) ÷ unique viewers, capped at 100; null without viewers. */
    conversionRate?: number | null
    /** The rate counts known buyers only (some sales have no recorded buyer): show it as a minimum. */
    conversionIsMinimum?: boolean
    runsPerViewer?: number | null
    /** Apps: runs by the creator themselves in the period (not part of Runs). */
    ownRuns?: number
    price?: number | null
    createdAt?: string | null
    unlisted?: boolean // earned in the window but no longer approved / listed
    private?: boolean  // private app
    deleted?: boolean  // earned in the window, item since deleted
    type: string
    slug?: string
    thumbnail?: string | null
    /** Battle rows: the generation's LIFETIME battle / win / remix counters (not windowed). */
    battleMetrics?: {
        battles: number
        wins: number
        remixes: number
        lifetime?: boolean
    }
    /** Credits whose buyer is unknown (legacy): unique buyers is a lower bound, so conversion is "—". */
    unknownBuyerCredits?: number
}

interface CreatorStats {
    promptPerformance: PerformanceItem[]
    appPerformance: PerformanceItem[]
    assetPerformance: PerformanceItem[]
    blogPerformance: PerformanceItem[]
    battlePerformance: PerformanceItem[]
    /** Full row count per table (the overview response carries only the top rows). */
    totals?: Partial<Record<'prompt' | 'asset' | 'app' | 'blog' | 'battle', number>>
    /** AI game Joules actually credited (ledger, all time), per game and Say-What-You-See difficulty. */
    gameEarnings?: { game: string; difficulty: string | null; amount: number; count: number }[]
}

interface CountDetail {
    total: number
    approved: number
    pending: number
    denied: number
    completed?: number
    expired?: number
}

interface InventoryCounts {
    rapps: CountDetail
    products: CountDetail
    prompts: CountDetail
    blogs: CountDetail
    bounties: CountDetail
    remixes: CountDetail
}

interface CreatorGameStats {
    totalCoins: number
    weeklyCoins: number
    totalGamesPlayed: number
    easyGamesPlayed: number
    mediumGamesPlayed: number
    hardGamesPlayed: number
    bestScoreEasy: number
    bestScoreMedium: number
    bestScoreHard: number
    earningsEasy?: number
    earningsMedium?: number
    earningsHard?: number
    dailyChallengePlays?: number
    dailyChallengeBestScore?: number
    currentStreak: number
    longestStreak: number
    rank: string
    lastPlayedAt: string | null
}

/** Conversion cell text: "—" when there were no viewers to convert. */
/** "≥ x%" when the rate is a floor (some sales have no recorded buyer, so there may be more distinct buyers). */
export const formatConversion = (rate?: number | null, isMinimum?: boolean) => (rate == null ? '—' : `${isMinimum ? '≥ ' : ''}${rate}%`)

export const CONVERSION_HELP = 'Unique buyers ÷ unique viewers in the selected period (apps: unique runners ÷ unique viewers). Your own views are excluded. Capped at 100%. "—" means no views were recorded. "≥" means some older sales have no recorded buyer, so the real rate is at least this.'

export type ContentSortKey = 'earnings' | 'views' | 'uniqueViewers' | 'salesCount' | 'conversionRate' | 'createdAt' | 'price'
export type ContentColKey = 'views' | 'uniqueViewers' | 'runs' | 'sales' | 'conversion' | 'price' | 'earnings' | 'created'
interface ContentCol { key: ContentColKey; label: string; sort?: ContentSortKey; title?: string }

/**
 * Column order for the content lists: Views first, then the activity (runs / sales) and the rate it produces, then
 * money, then the created date. Shared by the screen and the CSV so both always say the same thing.
 */
export function contentColumns(type: string): ContentCol[] {
    const views: ContentCol = { key: 'views', label: 'Views', sort: 'views', title: 'Page views in the period (one per visitor per day; your own views excluded)' }
    const created: ContentCol = { key: 'created', label: 'Created', sort: 'createdAt', title: 'When you created it' }
    const earnings: ContentCol = { key: 'earnings', label: 'Earnings', sort: 'earnings', title: 'Joules credited to you in the period' }
    const conversion: ContentCol = { key: 'conversion', label: 'Conversion %', sort: 'conversionRate' }
    if (type === 'blog') return [views, { key: 'uniqueViewers', label: 'Unique viewers', sort: 'uniqueViewers' }, created]
    if (type === 'app') return [views, { key: 'runs', label: 'Runs', sort: 'salesCount', title: 'Runs by other users in the period, free runs included (your own test runs are not counted)' }, conversion, { key: 'price', label: 'App fee', sort: 'price', title: 'Your fee per run (current price)' }, earnings, created]
    if (type === 'prompt') return [views, { key: 'sales', label: 'Sales', sort: 'salesCount', title: 'Paid purchases in the period (Joule and card)' }, conversion, { key: 'price', label: 'Price', sort: 'price', title: 'Current prompt price' }, earnings, created]
    return [views, { key: 'sales', label: 'Sales', sort: 'salesCount', title: 'Paid purchases in the period (Joule and card)' }, conversion, earnings, created]
}

const coinImg = (cls = 'w-3.5 h-3.5') => <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className={cls} alt="J" />

const fmtCreated = (v: unknown) => {
    if (!v) return '—'
    const d = new Date(String(v))
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export function renderContentCell(key: ContentColKey, item: any) {
    switch (key) {
        case 'views': return <span className="text-muted-foreground font-mono text-xs">{(item.views || 0).toLocaleString()}</span>
        case 'uniqueViewers': return <span className="text-muted-foreground font-mono text-xs">{(item.uniqueViewers || 0).toLocaleString()}</span>
        case 'runs':
        case 'sales': return <span className="font-mono text-sm">{(item.salesCount || 0).toLocaleString()}</span>
        case 'conversion': return <span className="text-muted-foreground font-mono text-xs">{formatConversion(item.conversionRate, item.conversionIsMinimum)}</span>
        case 'price': return item.price == null ? <span className="text-muted-foreground">—</span> : <div className="flex items-center justify-end gap-1 text-muted-foreground font-mono text-xs">{item.price}{coinImg('w-3 h-3')}</div>
        case 'earnings': return <div className="flex items-center justify-end gap-1 font-medium text-green-600 dark:text-green-400">{(item.earnings || 0).toLocaleString()}{coinImg()}</div>
        case 'created': return <span className="text-muted-foreground text-xs whitespace-nowrap" suppressHydrationWarning>{fmtCreated(item.createdAt)}</span>
    }
}

/** Small status tags for rows that are not live listings. */
export const ItemFlags = ({ item }: { item: { unlisted?: boolean; private?: boolean; deleted?: boolean } }) => (
    <>
        {item.deleted ? (
            <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium bg-red-500/10 text-red-500">Deleted</span>
        ) : item.unlisted ? (
            <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium bg-amber-500/10 text-amber-600" title="Earned in this period but no longer approved or listed">Unlisted</span>
        ) : null}
        {item.private && <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium bg-slate-500/10 text-slate-500">Private</span>}
    </>
)

export const CreatorPerformance = ({ stats, inventory, isLoading, user, dateRange = 'all', tz }: { stats?: CreatorStats, inventory?: InventoryCounts, isLoading: boolean, user?: any, dateRange?: string, tz?: string }) => {
    const [activeTab, setActiveTab] = useState('apps')
    // "See All" pages show the SAME window (range + zone) as this overview.
    const windowQuery = `?${new URLSearchParams({ range: dateRange, ...(tz ? { tz } : {}) }).toString()}`
    const [gameStats, setGameStats] = useState<CreatorGameStats | null>(null)
    const [gameStatsLoading, setGameStatsLoading] = useState(false)
    const [pdStats, setPdStats] = useState<{ unlockedLevel: number; totalCoins: number } | null>(null)
    // AI Games has no windowed list: its "See Full List" opens the (all-time) transaction history, labelled as such.
    const activeTabHref = activeTab === 'ai-games' ? '/dashboard/analytics/view/my-transactions' : `/dashboard/analytics/view/my-${activeTab}${windowQuery}`

    useEffect(() => {
        let cancelled = false

        setGameStatsLoading(true)
        fetchMyGameStats()
            .then((data) => {
                if (cancelled) return
                setGameStats(data?.stats || null)
            })
            .catch(() => {
                if (cancelled) return
                setGameStats(null)
            })
            .finally(() => {
                if (!cancelled) setGameStatsLoading(false)
            })

        // Prompt Debugger has no difficulty tiers, so it gets a single summary
        // row (current level + total earned) rather than SWYS's easy/medium/
        // hard breakdown.
        fetchMyPromptDebuggerStats()
            .then((data) => {
                if (cancelled) return
                setPdStats(data?.stats ? { unlockedLevel: data.stats.unlockedLevel || 1, totalCoins: data.stats.totalCoins || 0 } : null)
            })
            .catch(() => {
                if (cancelled) return
                setPdStats(null)
            })

        return () => {
            cancelled = true
        }
    }, [])
    
    if (isLoading) {
        return (
            <div className="space-y-8 animate-in fade-in duration-500">
                 {/* Inventory Skeleton */}
                 <div className="space-y-4">
                    <div className="h-6 w-40 bg-muted rounded animate-pulse" />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[1,2,3,4].map(i => (
                            <div key={i} className="bg-card border rounded-xl p-6 space-y-3">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-2">
                                        <div className="h-3 w-16 bg-muted rounded animate-pulse" />
                                        <div className="h-7 w-20 bg-muted rounded animate-pulse" />
                                    </div>
                                    <div className="w-10 h-10 rounded-lg bg-muted animate-pulse" />
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>

                 {/* Detailed Performance Skeleton */}
                 <div className="space-y-2">
                    <Skeleton className="h-6 w-40 bg-slate-200 dark:bg-slate-700" />
                    <div className="space-y-4">
                        {/* Tabs List Skeleton */}
                        <div className="flex gap-2 bg-muted/50 p-1 w-full md:w-fit rounded-lg overflow-hidden">
                             {[1,2,3,4,5,6,7].map(i => (
                                 <Skeleton key={i} className="h-8 w-24 rounded-md bg-slate-200 dark:bg-slate-700" />
                             ))}
                        </div>
                        
                        <div className="p-4 space-y-4">
                             {[1,2,3,4,5].map(i => (
                                 <div key={i} className="flex items-center justify-between py-3 border-b last:border-0">
                                     <div className="flex items-center gap-3">
                                         <div className="w-10 h-10 rounded-md bg-muted animate-pulse" />
                                         <div className="space-y-2">
                                             <div className="h-4 w-40 bg-muted rounded animate-pulse" />
                                             <div className="h-3 w-20 bg-muted rounded animate-pulse" />
                                         </div>
                                     </div>
                                     <div className="flex gap-12">
                                         <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                                         <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                                         <div className="h-4 w-16 bg-muted rounded animate-pulse" />
                                     </div>
                                 </div>
                             ))}
                        </div>
                    </div>
                 </div>
            </div>
        )
    }

    // InventoryCard component is now imported from @/components/ui/dashboard/InventoryCard

    const PerformanceTable = ({ data, type }: { data: PerformanceItem[], type: 'app' | 'prompt' | 'asset' | 'blog' | 'battle' }) => {
        const displayData = data || [];
        // The server sends only the top rows; `totals` says how many the full list has.
        const totalRows = stats?.totals?.[type] ?? displayData.length
        
        return (
        <div className="rounded-xl border overflow-hidden px-3 md:px-0">
             {(!displayData || displayData.length === 0) ? (
                <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
                    <Box className="w-8 h-8 opacity-20" />
                    <p>No data available for this category yet.</p>
                </div>
            ) : (
                <div className="overflow-x-auto scrollbar-hide">
                    <table className="w-full text-sm text-left align-middle">
                        <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                            <tr>
                                <th className="p-4 font-medium">Name</th>
                                {type === 'battle' ? (
                                    <>
                                        <th className="p-4 font-medium text-right" title="Lifetime count, not limited to the selected period">Battles (lifetime)</th>
                                        <th className="p-4 font-medium text-right" title="Lifetime count, not limited to the selected period">Wins (lifetime)</th>
                                        <th className="p-4 font-medium text-right" title="Lifetime count, not limited to the selected period">Remixes (lifetime)</th>
                                        <th className="p-4 font-medium text-right">Earnings</th>
                                    </>
                                ) : (
                                    contentColumns(type).map((c) => (
                                        <th key={c.key} className="p-4 font-medium text-right" title={c.title}>
                                            <div className="flex items-center justify-end gap-1">
                                                {c.label}
                                                {c.key === 'conversion' && (
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                                            <TooltipContent className="max-w-xs">{CONVERSION_HELP}</TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                )}
                                            </div>
                                        </th>
                                    ))
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {displayData.slice(0, 5).map((item) => (
                                <tr key={item.id} className="hover:bg-muted/30 transition-colors group">
                                    <td className="p-5 font-medium truncate max-w-[200px]">
                                        <div className="flex items-center gap-3">
                                            {/* Icon or Thumbnail based on type */}
                                            {item.thumbnail ? (
                                                <div className="w-8 h-8 rounded-md overflow-hidden flex-shrink-0 bg-muted">
                                                    <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                                                </div>
                                            ) : (
                                                <>
                                                    {type === 'app' && <Zap className="w-4 h-4 text-blue-500" />}
                                                    {type === 'prompt' && <FileText className="w-4 h-4 text-purple-500" />}
                                                    {type === 'asset' && <Image className="w-4 h-4 text-emerald-500" />}
                                                    {type === 'blog' && <BarChart3 className="w-4 h-4 text-orange-500" />}
                                                    {type === 'battle' && <Trophy className="w-4 h-4 text-yellow-500" />}
                                                </>
                                            )}
                                            <span className="truncate text-sm min-w-0" title={item.title}>{item.title}</span>
                                            <ItemFlags item={item} />
                                        </div>
                                    </td>
                                    {type === 'battle' ? (
                                        <>
                                            <td className="p-4 text-right text-muted-foreground">{item.battleMetrics?.battles || 0}</td>
                                            <td className="p-4 text-right text-emerald-600 font-medium">{item.battleMetrics?.wins || 0}</td>
                                            <td className="p-4 text-right text-indigo-500 font-medium">{item.battleMetrics?.remixes || 0}</td>
                                            <td className="p-4 text-right text-green-600 font-bold">
                                                <div className="flex items-center justify-end gap-1">
                                                    {item.earnings.toLocaleString()}
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            </td>
                                        </>
                                    ) : (
                                        contentColumns(type).map((c) => (
                                            <td key={c.key} className="p-4 text-right" title={c.key === 'conversion' && type === 'app' && item.runsPerViewer != null ? `${item.runsPerViewer} runs per unique viewer` : c.key === 'runs' && item.ownRuns ? `Plus ${item.ownRuns} run(s) by you, not counted` : undefined}>
                                                {renderContentCell(c.key, item)}
                                            </td>
                                        ))
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
             {totalRows > 5 && (
                <div className="bg-muted/30 p-2 text-center border-t">
                    <Link 
                        href={`/dashboard/analytics/view/my-${type}s${windowQuery}`} 
                        className="text-xs font-medium text-primary hover:underline flex items-center justify-center gap-1"
                    >
                        See All {type === 'app' ? 'Apps' : type === 'prompt' ? 'Prompts' : type === 'asset' ? 'Assets' : 'Items'} <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>
            )}
        </div>
    )
    }

    const AiGamesSummaryTable = () => {
        // EARNED comes from the ledger (Joules that actually reached your wallet), never from the game counters: the
        // counters can drift from the wallet, and "One Image Challenge" used to be a leftover (total − SWYS tiers).
        const ledger = stats?.gameEarnings
        const ledgerSum = (game: string, difficulty?: string) =>
            (ledger || []).filter((g) => g.game === game && (difficulty === undefined || g.difficulty === difficulty)).reduce((n, g) => n + (g.amount || 0), 0)
        const earnedFor = (game: string, difficulty: string | undefined, counter: number) => (ledger ? ledgerSum(game, difficulty) : counter)

        const levels = [
            { key: 'easy', label: 'Easy', plays: gameStats?.easyGamesPlayed || 0, winning: gameStats?.bestScoreEasy || 0, earned: earnedFor('say-what-you-see', 'easy', gameStats?.earningsEasy || 0) },
            { key: 'medium', label: 'Medium', plays: gameStats?.mediumGamesPlayed || 0, winning: gameStats?.bestScoreMedium || 0, earned: earnedFor('say-what-you-see', 'medium', gameStats?.earningsMedium || 0) },
            { key: 'hard', label: 'Hard', plays: gameStats?.hardGamesPlayed || 0, winning: gameStats?.bestScoreHard || 0, earned: earnedFor('say-what-you-see', 'hard', gameStats?.earningsHard || 0) },
        ].filter((level) => level.plays > 0 || level.earned > 0)

        // Prompt Debugger has no difficulty tiers — one row for it, showing
        // the level currently reached and total earned from it.
        const pdEarned = earnedFor('prompt-debugger', undefined, pdStats?.totalCoins || 0)
        const hasPdPlay = Boolean((pdStats && pdStats.unlockedLevel > 1) || pdEarned > 0)

        const swysTotalEarned = levels.reduce((n, l) => n + l.earned, 0)
        const dailyChallengeEarned = ledger ? ledgerSum('daily-challenge') : Math.max(0, (gameStats?.totalCoins || 0) - swysTotalEarned)
        const hasDailyChallengePlay = dailyChallengeEarned > 0 || (gameStats?.dailyChallengePlays || 0) > 0
        // Ledger total = every game reward credit (a reward the rows above cannot place is still in the total).
        const overallEarning = ledger ? ledger.reduce((n, g) => n + (g.amount || 0), 0) : (gameStats?.totalCoins || 0) + (pdStats?.totalCoins || 0)
        const unplaced = ledger ? Math.max(0, overallEarning - swysTotalEarned - pdEarned - dailyChallengeEarned) : 0

        return (
            <div className="space-y-5">
                <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                    {gameStatsLoading ? (
                        <div className="p-6 text-sm text-muted-foreground">Loading AI game stats...</div>
                    ) : !gameStats && !hasPdPlay && !hasDailyChallengePlay ? (
                        <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
                            <Box className="w-8 h-8 opacity-20" />
                            <p>No AI games stats available yet.</p>
                        </div>
                    ) : levels.length === 0 && !hasPdPlay && !hasDailyChallengePlay ? (
                        <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
                            <Box className="w-8 h-8 opacity-20" />
                            <p>No played AI game levels found yet.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto scrollbar-hide">
                            <p className="px-4 pt-3 text-xs text-muted-foreground">All-time totals (not limited to the selected period).</p>
                            <table className="w-full text-sm text-left align-middle">
                                <thead className="text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="p-4 font-medium">Game Name</th>
                                        <th className="p-4 font-medium">Level</th>
                                        <th className="p-4 font-medium text-right">Plays</th>
                                        <th className="p-4 font-medium text-right">Best Score</th>
                                        <th className="p-4 font-medium text-right">Earned</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {levels.map((level) => (
                                        <tr key={level.key} className="transition-colors">
                                            <td className="p-4 font-medium">Say What You See</td>
                                            <td className="p-4">{level.label}</td>
                                            <td className="p-4 text-right font-medium">{level.plays}</td>
                                            <td className="p-4 text-right font-medium">{level.winning}%</td>
                                            <td className="p-4 text-right font-medium">
                                                <div className="flex items-center justify-end gap-1 text-green-600 font-bold">
                                                    {level.earned.toLocaleString()}
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {hasPdPlay && (
                                        <tr className="transition-colors">
                                            <td className="p-4 font-medium">Prompt Debugger</td>
                                            <td className="p-4">{pdStats ? `Level ${pdStats.unlockedLevel}` : '—'}</td>
                                            <td className="p-4 text-right font-medium">—</td>
                                            <td className="p-4 text-right font-medium">—</td>
                                            <td className="p-4 text-right font-medium">
                                                <div className="flex items-center justify-end gap-1 text-green-600 font-bold">
                                                    {pdEarned.toLocaleString()}
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                    {hasDailyChallengePlay && (
                                        <tr className="transition-colors">
                                            <td className="p-4 font-medium">One Image Challenge</td>
                                            <td className="p-4">Daily</td>
                                            <td className="p-4 text-right font-medium">{gameStats?.dailyChallengePlays || 0}</td>
                                            <td className="p-4 text-right font-medium">{gameStats?.dailyChallengeBestScore ? `${gameStats.dailyChallengeBestScore}%` : '—'}</td>
                                            <td className="p-4 text-right font-medium">
                                                <div className="flex items-center justify-end gap-1 text-green-600 font-bold">
                                                    {dailyChallengeEarned.toLocaleString()}
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                    {unplaced > 0 && (
                                        <tr className="transition-colors">
                                            <td className="p-4 font-medium">Other game rewards</td>
                                            <td className="p-4 text-muted-foreground">—</td>
                                            <td className="p-4 text-right font-medium">—</td>
                                            <td className="p-4 text-right font-medium">—</td>
                                            <td className="p-4 text-right font-medium" title="Game rewards whose game could not be identified (older rewards)">
                                                <div className="flex items-center justify-end gap-1 text-green-600 font-bold">
                                                    {unplaced.toLocaleString()}
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot className="border-t-2 border-border bg-muted/20">
                                    <tr>
                                        <td colSpan={3} />
                                        <td className="p-4 text-right text-xs font-semibold uppercase text-muted-foreground tracking-wide">
                                            Overall Earning
                                        </td>
                                        <td className="p-4 text-right text-green-600 font-bold">
                                            <div className="flex items-center justify-end gap-1">
                                                {overallEarning.toLocaleString()}
                                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                            </div>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
             {/* 1. Inventory Overview */}
             <div className="space-y-2">
                <h2 className="text-lg font-semibold tracking-tight">Content Inventory</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <InventoryCard title="AI Apps" counts={inventory?.rapps} icon={Zap} color="text-blue-500" />
                    <InventoryCard title="Prompts" counts={inventory?.prompts} icon={FileText} color="text-purple-500" />
                    <InventoryCard title="Assets" counts={inventory?.products} icon={Image} color="text-emerald-500" />
                    <InventoryCard title="Blogs" counts={inventory?.blogs} icon={BarChart3} color="text-pink-500" />
                    <InventoryCard title="Battle/Remixes" counts={inventory?.remixes} icon={Trophy} color="text-yellow-500" />
                    <InventoryCard
                      title="Bounties"
                      counts={inventory?.bounties}
                      icon={Gift}
                      color="text-orange-500"
                      customTooltip={
                        <div className="space-y-2 min-w-[160px]">
                          <p className="font-semibold text-xs text-muted-foreground uppercase border-b pb-1 mb-1">Bounties Status</p>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-green-500">● Live</span>
                            <span className="font-mono font-medium">{inventory?.bounties?.approved || 0}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-amber-500">● Pending</span>
                            <span className="font-mono font-medium">{inventory?.bounties?.pending || 0}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-red-500">● Denied</span>
                            <span className="font-mono font-medium">{inventory?.bounties?.denied || 0}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-blue-500">● Completed</span>
                            <span className="font-mono font-medium">{inventory?.bounties?.completed || 0}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-muted-foreground">● Expired</span>
                            <span className="font-mono font-medium">{inventory?.bounties?.expired || 0}</span>
                          </div>
                        </div>
                      }
                    />
                </div>
            </div>

            {/* 2. Detailed Performance Tabs */}
             <div className="space-y-2 mt-8 md:mt-2">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold tracking-tight">Performance Analytics</h2>
                     <Link href={activeTabHref}>
                        <div className="text-xs text-muted-foreground h-7 hover:text-primary flex items-center cursor-pointer">
                            {activeTab === 'ai-games' ? 'See Full History (all time)' : 'See Full List'} <ArrowRight className="w-3 h-3 ml-1" />
                        </div>
                    </Link>
                </div>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-transparent p-0 mb-4 w-full md:w-auto overflow-x-auto justify-start scrollbar-hide h-auto gap-6 rounded-none">
                    <TabsTrigger value="apps" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2  hover:text-white transition-colors"><Zap className="w-4 h-4"/> Top Apps</TabsTrigger>
                    <TabsTrigger value="prompts" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2  hover:text-white transition-colors"><FileText className="w-4 h-4"/> Top Prompts</TabsTrigger>
                    <TabsTrigger value="assets" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2  hover:text-white transition-colors"><Image className="w-4 h-4"/> Top Assets</TabsTrigger>
                    <TabsTrigger value="blogs" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2  hover:text-white transition-colors"><BarChart3 className="w-4 h-4"/> Top Blogs</TabsTrigger>
                    <TabsTrigger value="battles" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2  hover:text-white transition-colors"><Trophy className="w-4 h-4"/> Battle & Remixes</TabsTrigger>
                    <TabsTrigger value="bounties" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2  hover:text-white transition-colors"><Gift className="w-4 h-4"/> My Bounties</TabsTrigger>
                    <TabsTrigger value="ai-games" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2  hover:text-white transition-colors"><Gamepad2 className="w-4 h-4"/> AI Games</TabsTrigger>
                </TabsList>

                    <TabsContent value="apps" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.appPerformance || []} type="app" />
                    </TabsContent>
                    <TabsContent value="prompts" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.promptPerformance || []} type="prompt" />
                    </TabsContent>
                    <TabsContent value="assets" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.assetPerformance || []} type="asset" />
                    </TabsContent>
                    <TabsContent value="blogs" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.blogPerformance || []} type="blog" />
                    </TabsContent>
                    <TabsContent value="battles" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.battlePerformance || []} type="battle" />
                    </TabsContent>
                     <TabsContent value="ai-games" className="animate-in fade-in-50">
                        <AiGamesSummaryTable />
                    </TabsContent>
                    <TabsContent value="bounties" className="animate-in fade-in-50">
                        <BountyPerformanceTable userId={user?.id} dateRange={dateRange} tz={tz} />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
