'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ShoppingCart, ArrowRight, Loader2, Search, Calendar } from 'lucide-react'
import Link from 'next/link'
import { Skeleton } from "@/components/ui/skeleton"
import { useAdminOrders, useWindowParams } from '@/app/hooks/use-analytics'
import { cn } from "@/lib/utils"
import { motion } from 'framer-motion'
import { ExportOrdersButton } from './ExportOrdersButton'
import { EXPORT_SLOT_ID } from './admin/tableParts'
import { useDebouncedInput } from './admin/useDebouncedInput'

interface AdminOrdersTableProps {
    isWidget?: boolean
    dateRange?: string
}

export const AdminOrdersTable = ({ isWidget = false, dateRange: externalDateRange }: AdminOrdersTableProps) => {
    const observerTarget = useRef<HTMLTableRowElement>(null)
    const windowQ = useWindowParams()
    const analyticsTz = windowQ.tz // dates are shown in the selected analytics timezone
    const [status, setStatus] = useState('all')
    // `search` is the committed (debounced, 300ms) value the query uses; the box types into searchBox.text.
    const [search, setSearch] = useState('')
    const searchBox = useDebouncedInput(search, setSearch, 300)
    const [internalDateRange, setInternalDateRange] = useState('7d')
    // Detail view: the export lives in the page header slot and uses THIS table's filters.
    const [exportSlot, setExportSlot] = useState<HTMLElement | null>(null)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { if (!isWidget) setExportSlot(document.getElementById(EXPORT_SLOT_ID)) }, [isWidget])
    
    // Use external dateRange if provided (for detail view), otherwise use internal
    const dateRange = externalDateRange || internalDateRange

    const buildQuery = () => {
        const q: any = { range: dateRange }
        if (status !== 'all') {
            q.status = status
        }
        if (search) {
            q.search = search
        }
        return q
    }
    
    const { 
        data, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage, 
        isPending: isLoading 
    } = useAdminOrders(isWidget ? 5 : 15, buildQuery())

    // Flatten pages
    const orders = useMemo(() => {
        return data?.pages.flatMap(page => page.docs) || []
    }, [data])

    // Infinite Scroll Observer
    useEffect(() => {
        if (isWidget) return 

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasNextPage) {
                    fetchNextPage()
                }
            },
            { threshold: 0.1 }
        )

        if (observerTarget.current) {
            observer.observe(observerTarget.current)
        }

        return () => observer.disconnect()
    }, [hasNextPage, fetchNextPage, isWidget])

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-transparent text-green-500 '
            case 'pending': return 'bg-transparent text-yellow-500 '
            case 'init': return 'bg-transparent text-blue-500'
            case 'rejected': return 'bg-transparent text-red-500 '
            default: return 'bg-transparent text-gray-500'
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-US', {
            timeZone: analyticsTz,
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }
    
    // Breakdown is only meaningful once money was actually collected, and legacy orders
    // without a stored base price can't be split reliably, so those show a dash.
    const inr = (n: number | null | undefined) =>
        typeof n === 'number' ? `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'
    const split = (order: any, key: 'basePrice' | 'gst' | 'gatewayCharge') =>
        order.status === 'completed' && typeof order.basePrice === 'number' ? inr(order[key]) : '—'

    const displayOrders = isWidget ? orders.slice(0, 5) : orders
    const totalOrders: number | undefined = data?.pages?.[0]?.totalDocs

    return (
        <div className="space-y-4">
            {exportSlot && createPortal(<ExportOrdersButton isAdmin={true} filters={{ status, search }} label="Export CSV" className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors" />, exportSlot)}
            {/* Header / Filter Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5 text-green-500" />
                        {isWidget ? "Recent Joule Orders" : "Joule Top-up Orders"}
                    </h3>
                    {isWidget && totalOrders !== undefined && (
                        <span className="text-xs text-muted-foreground">
                            Showing {Math.min(5, totalOrders)} of {totalOrders.toLocaleString()} in this window
                        </span>
                    )}
                    {isWidget && (totalOrders === undefined || totalOrders > 5) && (
                        <Link href={`/dashboard/analytics/admin/view/orders?${new URLSearchParams(windowQ as Record<string, string>).toString()}`}>
                            <div className="text-xs text-muted-foreground h-7 hover:text-primary flex items-center">
                                View Full List <ArrowRight className="w-3 h-3 ml-1" />
                            </div>
                        </Link>
                    )}
                </div>

                <div className={cn("flex flex-col sm:flex-row gap-3 w-full lg:w-auto", isWidget && "hidden")}>
                    {/* Date Range - only show in detail view if no external dateRange */}
                    {!externalDateRange && (
                        <Select value={internalDateRange} onValueChange={setInternalDateRange}>
                            <SelectTrigger className="w-full sm:w-[140px] h-9 text-sm">
                                <Calendar className="w-3 h-3 mr-2" />
                                <SelectValue placeholder="Date Range" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">Last 7 Days</SelectItem>
                                <SelectItem value="30d">Last 30 Days</SelectItem>
                                <SelectItem value="90d">Last 90 Days</SelectItem>
                                <SelectItem value="all">All Time</SelectItem>
                            </SelectContent>
                        </Select>
                    )}

                    {/* Search */}
                    <div className="relative w-full sm:w-60">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search by email..." 
                            className="pl-9 h-9 text-sm"
                            value={searchBox.text}
                            onChange={(e) => searchBox.setText(e.target.value)}
                        />
                    </div>

                    {/* Status Filter */}
                    <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className="w-full sm:w-[130px] h-9 text-sm">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="init">Init</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden scrollbar-hide">
                <Table containerClassName="scrollbar-hide">
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead>Date</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Base</TableHead>
                            <TableHead>GST</TableHead>
                            <TableHead>Gateway</TableHead>
                            <TableHead>Total paid</TableHead>
                            <TableHead>Joules</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && orders.length === 0 ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-32 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-20 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-6 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                </TableRow>
                            ))
                        ) : orders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                                    No orders found for this period.
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                                {displayOrders.map((order: any) => (
                                    <motion.tr 
                                        key={order.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="border-b hover:bg-muted/50 transition-colors"
                                    >
                                        <TableCell className="text-muted-foreground text-sm">
                                            {formatDate(order.createdAt)}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                {order.userName ? (
                                                    <Link 
                                                        href={`/users/${order.userName}`}
                                                        className="truncate max-w-[150px] hover:text-primary hover:underline transition-colors" 
                                                        title={order.userEmail}
                                                    >
                                                        {order.userEmail || 'Unknown User'}
                                                    </Link>
                                                ) : (
                                                    <span className="truncate max-w-[150px]" title={order.userEmail}>
                                                        {order.userEmail || 'Unknown User'}
                                                    </span>
                                                )}
                                                {order.userName && (
                                                    <Link 
                                                        href={`/users/${order.userName}`}
                                                        className="text-xs text-muted-foreground hover:text-primary hover:underline transition-colors"
                                                    >
                                                        @{order.userName}
                                                    </Link>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm tabular-nums">{split(order, 'basePrice')}</TableCell>
                                        <TableCell className="text-sm tabular-nums">{split(order, 'gst')}</TableCell>
                                        <TableCell className="text-sm tabular-nums">{split(order, 'gatewayCharge')}</TableCell>
                                        <TableCell className="font-medium tabular-nums">{inr(order.total)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1 font-semibold">
                                                {order.totalCoins?.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-4 h-4" alt="J" />
                                            </div>
                                        </TableCell>
                                        <TableCell className="uppercase text-xs font-semibold text-muted-foreground">
                                            {order.paymentMethod}
                                        </TableCell>
                                        <TableCell className="text-right capitalize">
                                            <Badge variant="outline" className={getStatusColor(order.status)}>
                                                {order.status}
                                            </Badge>
                                        </TableCell>
                                    </motion.tr>
                                ))}

                                {/* Infinite Scroll Anchor */}
                                {!isWidget && hasNextPage && (
                                    <TableRow ref={observerTarget}>
                                        <TableCell colSpan={9} className="h-16 text-center text-muted-foreground">
                                            <div className="flex items-center justify-center gap-2 text-sm">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Loading more orders...
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
