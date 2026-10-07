'use client'

import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import axios from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'
import { useWindowParams, dayInTz, dateTimeInTz, fetchAllPages } from '@/app/hooks/use-analytics'
import { downloadCsv, toCsv, type CsvValue } from '@/lib/csv'

export const ExportOrdersButton = ({ dateRange = 'all', isAdmin = false }: { dateRange?: string, isAdmin?: boolean }) => {
    // Admin export follows the shared analytics window; creator export keeps its own dateRange preset.
    const w = useWindowParams()
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        try {
            // Calculate Date Filter
            let startDate: Date | null = null
            const now = new Date()

            if (!isAdmin && dateRange && dateRange !== 'all') {
                 startDate = new Date()
                 const days = parseInt(dateRange.replace('d', ''))
                 if (!isNaN(days)) {
                     startDate.setDate(now.getDate() - days)
                 }
            }

            // Build Query - use admin-orders endpoint for admin, get-user-orders otherwise
            const baseEndpoint = isAdmin 
                ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/admin-orders`
                : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/get-user-orders`
            
            let query = `${baseEndpoint}?limit=1000&sort=-createdAt`

            if (isAdmin) {
                query += `&${new URLSearchParams(w as Record<string, string>).toString()}`
            } else if (startDate) {
                query += `&where[createdAt][greater_than_equal]=${startDate.toISOString()}`
            }

            // Fetch every page (the server caps page size), so the export is complete.
            const all = await fetchAllPages(
                async (page) => (await axios.get(`${query}&page=${page}`, { withCredentials: true })).data,
                (res) => res?.docs,
                (res) => !!res?.hasNextPage,
            )
            const orders = all.docs

            if (!orders || orders.length === 0) {
                toast.error("No orders found to export.")
                setIsExporting(false)
                return
            }

            const headers = isAdmin
                ? ['Date', 'User Email', 'Username', 'Order ID', 'Joules', 'Amount', 'Method', 'Status']
                : ['Date', 'Order ID', 'Joules', 'Amount', 'Method', 'Status']
            const rows: CsvValue[][] = orders.map((order: any) => {
                // Format: YYYY-MM-DD HH:mm:ss in the selected analytics timezone
                const dateStr = (order.createdAt && dateTimeInTz(order.createdAt, w.tz)) || 'N/A'
                const common: CsvValue[] = [order.id, order.totalCoins || 0, order.total || 0, order.paymentMethod || 'N/A', order.status || 'pending']
                return isAdmin
                    ? [dateStr, order.userEmail || 'N/A', order.userName || 'N/A', ...common]
                    : [dateStr, ...common]
            })

            const windowTag = isAdmin && w.range === 'custom' && w.from && w.to ? `${w.from}_to_${w.to}` : isAdmin ? w.range : dateRange
            downloadCsv(`${isAdmin ? 'orders' : 'my_orders'}_${windowTag}_${dayInTz(new Date(), w.tz)}.csv`, toCsv(headers, rows))
            if (all.capped) toast.warning('Export stopped at the 500-page safety limit, so it may be incomplete. Narrow the date range and export again.')
            else toast.success("Orders exported successfully")

        } catch (error) {
            console.error(error)
            toast.error("Failed to export orders. Please try again.")
        } finally {
            setIsExporting(false)
        }
    }

    return (
        <Button 
            variant="outline" 
            size="sm" 
            onClick={handleExport} 
            disabled={isExporting}
            className="flex items-center gap-2 h-9"
        >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export Orders
        </Button>
    )
}
