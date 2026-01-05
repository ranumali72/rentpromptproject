'use client'

import { useState, useEffect } from 'react'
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
import { Loader2, ArrowLeft, ArrowRight, ShoppingCart } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface Order {
    id: string
    totalCoins: number
    totalBasePrice: number
    total: number
    paymentMethod: string
    status: string
    createdAt: string
}

export const OrderHistoryTable = () => {
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [hasNextPage, setHasNextPage] = useState(false)
    const [hasPrevPage, setHasPrevPage] = useState(false)

    const fetchOrders = async (page: number) => {
        setLoading(true)
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/get-user-orders?page=${page}&limit=5`, {
                credentials: 'include'
            })
            if (!response.ok) throw new Error('Failed to fetch orders')
            const data = await response.json()
            setOrders(data.docs)
            setTotalPages(data.totalPages)
            setHasNextPage(data.hasNextPage)
            setHasPrevPage(data.hasPrevPage)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOrders(page)
    }, [page])

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
            case 'pending': return 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20'
            case 'rejected': return 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
            default: return 'bg-gray-500/10 text-gray-500 hover:bg-gray-500/20'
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

    return (
        <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold tracking-tight px-1 flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-primary" /> 
                    Joule Purchase History
                </h2>
            </div>
            
            <div className="rounded-xl border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Joules</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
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
                            orders.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-medium text-muted-foreground">
                                        {formatDate(order.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1 font-semibold">
                                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-4 h-4" alt="J" />
                                            {order.totalCoins?.toLocaleString()}
                                        </div>
                                    </TableCell>
                                    <TableCell>₹{order.total?.toLocaleString()}</TableCell>
                                    <TableCell className="uppercase text-xs font-semibold text-muted-foreground">
                                        {order.paymentMethod}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant="secondary" className={getStatusColor(order.status)}>
                                            {order.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 py-4">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={!hasPrevPage || loading}
                        className="rounded-full shadow-sm"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium min-w-[100px] text-center">
                        Page {page} of {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setPage(p => p + 1)}
                        disabled={!hasNextPage || loading}
                        className="rounded-full shadow-sm"
                    >
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>
            )}
        </div>
    )
}
