'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ShoppingCart, ArrowRight, Loader2, CheckCircle, Clock, XCircle, Search } from 'lucide-react'
import Link from 'next/link'
import { Skeleton } from "@/components/ui/skeleton"
import { useInfiniteOrders } from '@/app/hooks/use-analytics'
import { useDebounce } from '@/app/hooks/use-debounce'
import { cn } from "@/lib/utils"
import { motion } from 'framer-motion'

interface OrderHistoryTableProps {
    isWidget?: boolean
}

export const OrderHistoryTable = ({ isWidget = false }: OrderHistoryTableProps) => {
    const observerTarget = useRef<HTMLTableRowElement>(null)
    const [status, setStatus] = useState('all')
    const [search, setSearch] = useState('')
    const debouncedSearch = useDebounce(search, 500)

    const buildQuery = () => {
        const q: any = {}
        if (status !== 'all') {
            q.status = status
        }
        if (debouncedSearch) {
            q.search = debouncedSearch
        }
        return q
    }
    
    const { 
        data, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage, 
        isLoading 
    } = useInfiniteOrders(isWidget ? 5 : 10, buildQuery())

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
            case 'completed': return 'bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-200 dark:border-green-900'
            case 'pending': return 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-200 dark:border-yellow-900'
            case 'rejected': return 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-200 dark:border-red-900'
            default: return 'bg-gray-500/10 text-gray-500 hover:bg-gray-500/20 border-gray-200 dark:border-gray-800'
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }
    
    // Allow limiting display manually if API limit didn't work effectively (though it should)
    const displayOrders = isWidget ? orders.slice(0, 5) : orders

    return (
        <div className="space-y-4">
            {/* Header / Filter Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <h3 className="text-lg font-semibold">
                        {isWidget ? "Recent Orders" : "Joule Purchase History"}
                    </h3>
                    {isWidget && (
                        <Link href="/dashboard/analytics/view/my-orders">
                            <Button variant="ghost" size="sm" className="text-xs h-7">
                                See Full History <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                        </Link>
                    )}
                </div>

                <div className={cn("flex flex-col sm:flex-row gap-3 w-full lg:w-auto", isWidget && "hidden")}>
                    {/* Search */}
                    <div className="relative w-full sm:w-60">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search orders..." 
                            className="pl-9 h-9 text-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Filters */}
                    <div className="flex gap-3 w-full sm:w-auto">
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger className="w-full sm:w-[130px] h-9 text-sm">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>
            
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead>Date</TableHead>
                            <TableHead>Joules</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && orders.length === 0 ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-20 bg-slate-200 dark:bg-slate-700" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-6 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                                </TableRow>
                            ))
                        ) : orders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No purchase history found.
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
                                        <TableCell className="font-medium text-muted-foreground">
                                            {formatDate(order.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1 font-semibold">
                                                {order.totalCoins?.toLocaleString()}
                                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-4 h-4" alt="J" />
                                            </div>
                                        </TableCell>
                                        <TableCell>₹{order.total?.toLocaleString()}</TableCell>
                                        <TableCell className="uppercase text-xs font-semibold text-muted-foreground">
                                            {order.paymentMethod}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant="outline" className={getStatusColor(order.status)}>
                                                {order.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                                                {order.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                                {order.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                                                {order.status}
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
