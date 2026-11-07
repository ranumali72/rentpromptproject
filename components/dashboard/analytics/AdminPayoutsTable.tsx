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
import { Wallet, ArrowRight, Loader2, Search, Calendar, CreditCard, Banknote, Globe } from 'lucide-react'
import Link from 'next/link'
import { Skeleton } from "@/components/ui/skeleton"
import { useAdminPayouts, useWindowParams } from '@/app/hooks/use-analytics' // Updated hook
import { cn } from "@/lib/utils"
import { motion } from 'framer-motion'
import { ExportAnalyticsButton } from './ExportAnalyticsButton'
import { EXPORT_SLOT_ID } from './admin/tableParts'
import { Coin } from './admin/ui'
import { useDebouncedInput } from './admin/useDebouncedInput'

interface AdminPayoutsTableProps {
    isWidget?: boolean
    dateRange?: string
}

export const AdminPayoutsTable = ({ isWidget = false, dateRange: externalDateRange }: AdminPayoutsTableProps) => {
    const observerTarget = useRef<HTMLTableRowElement>(null)
    const windowQ = useWindowParams()
    const analyticsTz = windowQ.tz // dates are shown in the selected analytics timezone
    const [status, setStatus] = useState('all')
    // `search` is the committed (debounced, 300ms) value the query uses; the box types into searchBox.text.
    const [search, setSearch] = useState('')
    const searchBox = useDebouncedInput(search, setSearch, 300)
    const [internalDateRange, setInternalDateRange] = useState('30d') // Default 30d for payouts
    // Detail view: the export lives in the page header slot and uses THIS table's filters.
    const [exportSlot, setExportSlot] = useState<HTMLElement | null>(null)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { if (!isWidget) setExportSlot(document.getElementById(EXPORT_SLOT_ID)) }, [isWidget])
    
    // Use external dateRange if provided (for detail view)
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
    } = useAdminPayouts(isWidget ? 5 : 10, buildQuery()) // 10 per page as requested

    // Flatten pages
    const payouts = useMemo(() => {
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
        switch (status.toLowerCase()) {
            case 'completed': return 'bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20'
            case 'processed': return 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-blue-500/20'
            case 'submitted': 
            case 'pending': return 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-500/20'
            case 'denied': 
            case 'rejected': return 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/20'
            default: return 'bg-slate-500/10 text-slate-500 hover:bg-slate-500/20 border-slate-500/20'
        }
    }

    const getMethodIcon = (method: string) => {
        switch (method.toLowerCase()) {
            case 'bank transfer': return <Banknote className="w-4 h-4" />
            case 'upi': return <CreditCard className="w-4 h-4" />
            case 'international': return <Globe className="w-4 h-4" />
            default: return <Wallet className="w-4 h-4" />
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
    
    const displayPayouts = isWidget ? payouts.slice(0, 5) : payouts
    const totalPayouts: number | undefined = data?.pages?.[0]?.totalDocs

    return (
        <div className="space-y-4">
            {exportSlot && createPortal(<ExportAnalyticsButton type="payouts" params={{ status: status !== 'all' ? status : undefined, search: search || undefined }} />, exportSlot)}
            {/* Header / Filter Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-orange-500" />
                        {isWidget ? "Recent Payouts" : "Payout Requests"}
                    </h3>
                    {!isWidget && (
                        <span className="text-xs text-muted-foreground" title="Payout totals on the Overview / Revenue tabs are dated by COMPLETION and leave staff out; this list is every request, dated by when it was requested.">
                            Listed by request date · every request (staff included)
                        </span>
                    )}
                    {isWidget && totalPayouts !== undefined && (
                        <span className="text-xs text-muted-foreground">
                            Showing {Math.min(5, totalPayouts)} of {totalPayouts.toLocaleString()} in this window
                        </span>
                    )}
                    {isWidget && (totalPayouts === undefined || totalPayouts > 5) && (
                        <Link href={`/dashboard/analytics/admin/view/payouts?${new URLSearchParams(windowQ as Record<string, string>).toString()}`}>
                            <div className="text-xs text-muted-foreground h-7 hover:text-primary flex items-center cursor-pointer">
                                View Full List <ArrowRight className="w-3 h-3 ml-1" />
                            </div>
                        </Link>
                    )}
                </div>

                <div className={cn("flex flex-col sm:flex-row gap-3 w-full lg:w-auto", isWidget && "hidden")}>
                    {/* Date Range - only show if internal control needed */}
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
                            placeholder="Search user, email..." 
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
                            <SelectItem value="submitted">Submitted</SelectItem> 
                            <SelectItem value="processed">Processed</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="denied">Denied</SelectItem>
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
                            <TableHead>Method</TableHead>
                            <TableHead title="Payouts are withdrawn from the Joule balance">Amount (Joules)</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && payouts.length === 0 ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-32 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-20 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-6 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                </TableRow>
                            ))
                        ) : payouts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No payout requests found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                                {displayPayouts.map((payout: any) => (
                                    <motion.tr 
                                        key={payout.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="border-b hover:bg-muted/50 transition-colors"
                                    >
                                        <TableCell className="text-muted-foreground text-sm">
                                            {formatDate(payout.createdAt)}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                {payout.user?.user_name ? (
                                                    <Link 
                                                        href={`/users/${payout.user.user_name}`}
                                                        className="truncate max-w-[150px] hover:text-primary hover:underline transition-colors"
                                                    >
                                                        @{payout.user.user_name}
                                                    </Link>
                                                ) : <span className="text-muted-foreground">Unknown</span>}
                                                <span className="text-xs text-muted-foreground truncate max-w-[150px]" title={payout.accountHolderName}>
                                                    {payout.accountHolderName || payout.user?.email}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-sm">
                                                {getMethodIcon(payout.method)}
                                                <span className="capitalize">{payout.method}</span>
                                            </div>
                                            <div className="text-xs text-muted-foreground max-w-[150px] truncate" title={payout.methodDetails}>
                                                {payout.methodDetails}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-1" title="Joules debited from the user's Joule balance">
                                                {payout.amount?.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                                <Coin className="h-4 w-4" />
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right capitalize">
                                            <Badge variant="outline" className={getStatusColor(payout.status)}>
                                                {payout.status}
                                            </Badge>
                                        </TableCell>
                                    </motion.tr>
                                ))}

                                {/* Infinite Scroll Anchor */}
                                {!isWidget && hasNextPage && (
                                    <TableRow ref={observerTarget}>
                                        <TableCell colSpan={5} className="h-16 text-center text-muted-foreground">
                                            <div className="flex items-center justify-center gap-2 text-sm">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Loading more requests...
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
