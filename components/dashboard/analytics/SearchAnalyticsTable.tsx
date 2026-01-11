import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { TrendingUp, Search, ArrowLeft, ArrowRight } from 'lucide-react'

interface SearchStat {
    id: string
    query: string
    count: number
    avgResultsFound: number
    date: string
}

import { Button } from "@/components/ui/button"

export const SearchAnalyticsTable = ({ dateRange }: { dateRange: string }) => {
    const [data, setData] = useState<SearchStat[]>([])
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)

    // Reset page when date range changes
    useEffect(() => {
        setPage(1)
    }, [dateRange])

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                // Fetch paginated data (limit=5 as requested)
                const res = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/analytics/search/admin?range=${dateRange}&page=${page}&limit=5`, {
                    withCredentials: true
                })
                if (res.data) {
                    if (Array.isArray(res.data.docs)) {
                        setData(res.data.docs)
                        setTotalPages(res.data.totalPages || 1)
                    } else if (Array.isArray(res.data.data)) {
                        setData(res.data.data.slice(0, 5))
                    }
                }
            } catch (e) {
                console.error("Failed to fetch search stats", e)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [dateRange, page])

    // REMOVED top-level loading check to prevent layout shift
    
    // No Data State (Only if not loading)
    if (!loading && data.length === 0 && page === 1) {
        return (
            <Card className="w-full bg-slate-950 border-slate-800">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Search className="w-5 h-5 text-purple-400"/> Search Analytics</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-slate-400 py-10">
                    No search data recorded for this period.
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-full bg-slate-950 border-slate-800 transition-all duration-200">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                    <Search className="w-5 h-5 text-purple-400"/> 
                    Top Search Queries
                </CardTitle>
                <CardDescription>
                    What users are searching for and what they are finding.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border border-slate-800 min-h-[300px]">
                    <Table containerClassName="scrollbar-hide">
                        <TableHeader className="bg-slate-900/50">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead className="text-slate-400">Query</TableHead>
                                <TableHead className="text-slate-400 text-right">Volume</TableHead>
                                <TableHead className="text-slate-400 text-right">Avg. Supply</TableHead>
                                <TableHead className="text-slate-400 text-center">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                // SKELETON LOADING STATE (Preserves Layout)
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i} className="border-slate-800">
                                        <TableCell><Skeleton className="h-4 w-32 bg-slate-800 dark:bg-slate-700" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-4 w-8 ml-auto bg-slate-800 dark:bg-slate-700" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-4 w-8 ml-auto bg-slate-800 dark:bg-slate-700" /></TableCell>
                                        <TableCell className="text-center"><Skeleton className="h-6 w-20 mx-auto bg-slate-800 dark:bg-slate-700 rounded-full" /></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                data.map((item) => (
                                    <TableRow key={item.id} className="border-slate-800 hover:bg-slate-900/50 animate-in fade-in-50">
                                        <TableCell className="font-medium text-slate-200 capitalize">{item.query}</TableCell>
                                        <TableCell className="text-right text-slate-300 font-bold">{item.count}</TableCell>
                                        <TableCell className="text-right text-slate-300">{Math.round(item.avgResultsFound)}</TableCell>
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

                {/* Pagination Controls */}
                <div className="flex items-center justify-center gap-4 mt-4">
                     <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1 || loading}
                        className="bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-200 rounded-full shadow-sm"
                    >
                        <ArrowLeft className="w-4 h-4" /> 
                    </Button>
                    <div className="text-sm font-medium text-slate-400 min-w-[100px] text-center">
                        Page {page} of {totalPages}
                    </div>
                    <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages || loading}
                        className="bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-200 rounded-full shadow-sm"
                    >
                        <ArrowRight className="w-4 h-4" />
                    </Button>
                </div>

            </CardContent>
        </Card>
    )
}

export const MarketOpportunities = () => {
    const [tips, setTips] = useState<{query: string, totalCount: number, avgResults: number}[]>([])
    const [loading, setLoading] = useState(true)

    // 🔧 PREVIEW MODE: Set to true to see dummy data, false for production
    const PREVIEW_MODE = true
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
                                <span className="text-xs text-red-400 font-medium">Only {Math.round(tip.avgResults)} results</span>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
