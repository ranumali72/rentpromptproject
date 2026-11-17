import { useState, useEffect } from 'react'
import axios from 'axios'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { TrendingUp, Search, ArrowLeft, ArrowRight, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { useWindowParams } from '@/app/hooks/use-analytics'

interface SearchStat {
    id: string
    query: string
    count: number
    avgResultsFound: number
    date: string
}

import { Button } from "@/components/ui/button"

interface SearchAnalyticsTableProps {
    isWidget?: boolean
}

export const SearchAnalyticsTable = ({ isWidget = false }: SearchAnalyticsTableProps) => {
    const w = useWindowParams()
    const windowKey = JSON.stringify(w)
    const [page, setPage] = useState(1)
    const limit = isWidget ? 5 : 10

    // Reset page when date range changes (adjusting state during render, React's alternative to a syncing effect).
    const [seenWindowKey, setSeenWindowKey] = useState(windowKey)
    if (windowKey !== seenWindowKey) {
        setSeenWindowKey(windowKey)
        setPage(1)
    }

    // react-query (not a bare effect): each window/page has its own cache entry, so a slow response for an old
    // window can never overwrite a newer one; the request is aborted when it is superseded; the admin Refresh
    // button (which invalidates every 'admin*' query) reloads it; and a failure is an error, not "no searches".
    const q = useQuery({
        queryKey: ['admin-search-table', w, page, limit],
        queryFn: async ({ signal }) => {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/analytics/search/admin`, {
                params: { ...w, page, limit },
                withCredentials: true,
                signal,
            })
            const d = res.data
            if (Array.isArray(d?.docs)) return { docs: d.docs as SearchStat[], totalPages: Number(d.totalPages) || 1 }
            if (Array.isArray(d?.data)) return { docs: (d.data as SearchStat[]).slice(0, limit), totalPages: 1 }
            throw new Error('Unexpected search analytics response')
        },
        retry: false,
        placeholderData: keepPreviousData,
        staleTime: 30_000,
    })
    const data: SearchStat[] = q.data?.docs ?? []
    const totalPages = q.data?.totalPages ?? 1
    const loading = q.isPending
    // Previous window/page still on screen while the next one loads: dim it so it is not read as the new one.
    const stale = q.isPlaceholderData || (q.isFetching && !q.isPending)

    if (q.isError) {
        return (
            <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Search className="w-5 h-5 text-purple-500" />
                    {isWidget ? "Top Search Queries" : "All Search Queries"}
                </h3>
                <div role="alert" className="rounded-xl border bg-card shadow-sm p-8 flex flex-col items-center gap-2 text-center text-sm text-destructive">
                    <AlertTriangle className="w-5 h-5 opacity-70" />
                    Could not load search analytics.
                    <Button variant="outline" size="sm" onClick={() => q.refetch()}>Retry</Button>
                </div>
            </div>
        )
    }

    // No Data State (Only if not loading)
    if (!loading && data.length === 0 && page === 1) {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Search className="w-5 h-5 text-purple-500" />
                        {isWidget ? "Top Search Queries" : "All Search Queries"}
                    </h3>
                    {isWidget && (
                        <Link href="/dashboard/analytics/admin/view/search">
                            <div className="text-xs text-muted-foreground h-7 hover:text-primary flex items-center">
                                View Full List <ArrowRight className="w-3 h-3 ml-1" />
                            </div>
                        </Link>
                    )}
                </div>
                <div className="rounded-xl border bg-card shadow-sm p-8 text-center text-muted-foreground">
                    No search data recorded for this period.
                </div>
            </div>
        )
    }

    if (isWidget) {
        return (
             <Card className="h-full border-purple-500/20 overflow-hidden flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 p-4 pb-3 sm:p-6 sm:pb-3">
                    <div className="min-w-0">
                         <CardTitle className="flex items-center gap-2 text-base text-purple-600 dark:text-purple-400">
                             <Search className="w-4 h-4" />
                             Top Search Queries
                         </CardTitle>
                         <CardDescription>Most searched terms on the platform.</CardDescription>
                    </div>
                    <Link href="/dashboard/analytics/admin/view/search" className="shrink-0 whitespace-nowrap text-xs font-medium text-muted-foreground hover:text-primary flex items-center gap-1">
                        View All <ArrowRight className="w-3 h-3" />
                    </Link>
                </CardHeader>
                <CardContent className={`p-0 overflow-hidden flex-1 transition-opacity ${stale ? 'opacity-50' : ''}`}>
                     <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead className="pl-4">Query</TableHead>
                                <TableHead className="text-right">Vol</TableHead>
                                <TableHead className="text-right">Sup</TableHead>
                                <TableHead className="text-center pr-4">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell className="pl-4"><Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-4 w-6 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-4 w-6 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                        <TableCell className="text-center pr-4"><Skeleton className="h-5 w-16 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full" /></TableCell>
                                    </TableRow>
                                ))
                            ) : data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                                        No recent searches.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.map((item) => (
                                    <TableRow key={item.id} className="border-b hover:bg-muted/50 transition-colors">
                                        <TableCell className="font-medium capitalize pl-4 truncate max-w-[120px]" title={item.query}>{item.query}</TableCell>
                                        <TableCell className="text-right font-bold">{item.count}</TableCell>
                                        <TableCell className="text-right">{item.avgResultsFound.toLocaleString(undefined, { maximumFractionDigits: 0 })}</TableCell>
                                        <TableCell className="text-center pr-4">
                                            {item.avgResultsFound === 0 ? (
                                                <Badge variant="destructive" className="bg-red-900/50 text-red-300 border-red-800 text-[10px] px-1 py-0 h-5">Missed</Badge>
                                            ) : item.avgResultsFound < 5 ? (
                                                 <Badge variant="outline" className="border-yellow-700 text-yellow-500 bg-yellow-900/20 text-[10px] px-1 py-0 h-5">Low</Badge>
                                            ) : (
                                                <Badge variant="outline" className="border-green-800 text-green-400 bg-green-900/20 text-[10px] px-1 py-0 h-5">Good</Badge>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                     </Table>
                </CardContent>
             </Card>
        )
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between md:justify-start gap-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Search className="w-5 h-5 text-purple-500" />
                    All Search Queries
                </h3>
            </div>

            <div className={`rounded-xl border bg-card shadow-sm overflow-hidden transition-opacity ${stale ? 'opacity-50' : ''}`}>
                <Table containerClassName="scrollbar-hide">
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead>Query</TableHead>
                            <TableHead className="text-right">Volume</TableHead>
                            <TableHead className="text-right">Avg. Supply</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-32 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-4 w-8 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-4 w-8 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell className="text-center"><Skeleton className="h-6 w-20 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full" /></TableCell>
                                </TableRow>
                            ))
                        ) : (
                            data.map((item) => (
                                <TableRow key={item.id} className="border-b hover:bg-muted/50 transition-colors">
                                    <TableCell className="font-medium capitalize">{item.query}</TableCell>
                                    <TableCell className="text-right font-bold">{item.count}</TableCell>
                                    <TableCell className="text-right">{item.avgResultsFound.toLocaleString(undefined, { maximumFractionDigits: 1 })}</TableCell>
                                    <TableCell className="text-center">
                                        {item.avgResultsFound === 0 ? (
                                            <Badge variant="destructive" className="bg-red-900/50 text-red-300 border-red-800">Missed Opportunity</Badge>
                                        ) : item.avgResultsFound < 5 ? (
                                             <Badge variant="outline" className="border-yellow-700 text-yellow-500 bg-yellow-900/20">Low Supply</Badge>
                                        ) : (
                                            <Badge variant="outline" className="border-green-800 text-green-400 bg-green-900/20">Healthy</Badge>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls - Only show in non-widget mode */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-4">
                     <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1 || q.isFetching}
                        className="rounded-full shadow-sm"
                    >
                        <ArrowLeft className="w-4 h-4" /> 
                    </Button>
                    <div className="text-sm font-medium text-muted-foreground min-w-[100px] text-center">
                        Page {page} of {totalPages}
                    </div>
                    <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages || q.isFetching}
                        className="rounded-full shadow-sm"
                    >
                        <ArrowRight className="w-4 h-4" />
                    </Button>
                </div>
            )}
        </div>
    )
}

export const MarketOpportunities = () => {
    const [tips, setTips] = useState<{query: string, totalCount: number, avgResults: number}[]>([])
    const [loading, setLoading] = useState(true)

    // 🔧 PREVIEW MODE: Set to true to see dummy data, false for production
    const PREVIEW_MODE = false
    const DUMMY_DATA = [
        { query: "midjourney character design", totalCount: 47, avgResults: 2 },
        { query: "stable diffusion anime", totalCount: 35, avgResults: 1 },
        { query: "gpt-4 code review prompts", totalCount: 28, avgResults: 0 },
        { query: "dalle 3 product mockups", totalCount: 22, avgResults: 3 },
        { query: "flux realistic portraits", totalCount: 19, avgResults: 1 },
        { query: "chatgpt business templates", totalCount: 15, avgResults: 4 },
    ]

    useEffect(() => {
        const fetchTips = async () => {
             // Fetch only once on mount
             try {
                const res = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/analytics/search/insights`, {
                    withCredentials: true
                })
                if (res.data && res.data.tips) {
                    setTips(res.data.tips)
                }
             } catch(e) { console.error(e) } 
             finally { setLoading(false) }
        }
        fetchTips()
    }, [])

    // Don't show skeleton to avoid layout shift if no tips are found
    if (loading) return null
    
    // Use dummy data in preview mode, otherwise use real data
    const displayTips = PREVIEW_MODE ? DUMMY_DATA : tips
    if (displayTips.length === 0) return null // Don't show if no opportunities

    return (
        <Card className="w-full bg-gradient-to-br from-indigo-950/50 to-purple-950/20 border-indigo-500/30 mb-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-indigo-300">
                    <TrendingUp className="w-5 h-5 text-indigo-400" />
                    Market Opportunities
                </CardTitle>
                <CardDescription className="text-indigo-200/70">
                    These are high-demand keywords with low competition. Create content for these to rank higher!
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {displayTips.map((tip, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-indigo-500/20">
                            <div>
                                <p className="text-sm text-slate-400 mb-1">Users are searching for...</p>
                                <p className="text-lg font-bold text-white capitalize">"{tip.query}"</p>
                            </div>
                            <div className="text-right">
                                <Badge className="bg-indigo-500 hover:bg-indigo-600 mb-1 block w-fit ml-auto">
                                    {tip.totalCount} Searches
                                </Badge>
                                <span className="text-xs text-red-400 font-medium">Only {tip.avgResults.toLocaleString(undefined, { maximumFractionDigits: 1 })} results</span>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
