'use client'

import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import { saveAs } from 'file-saver'
import axios from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'

export const ExportOrdersButton = () => {
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        try {
            // Fetch orders with a high limit to get "all" (or most reasonable amount)
            const response = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/get-user-orders?limit=1000&sort=-createdAt`, { 
                withCredentials: true 
            })
            
            const orders = response.data.docs

            if (!orders || orders.length === 0) {
                toast.error("No orders found to export.")
                setIsExporting(false)
                return
            }

            // CSV Header
            let csvContent = "Date,Order ID,Joules,Amount,Method,Status\n"

            orders.forEach((order: any) => {
                let dateStr = 'N/A'
                try {
                    if (order.createdAt) {
                        const d = new Date(order.createdAt)
                        if (!isNaN(d.getTime())) {
                            // Format: YYYY-MM-DD HH:mm:ss (Local Time)
                             dateStr = d.getFullYear() + '-' +
                                String(d.getMonth() + 1).padStart(2, '0') + '-' +
                                String(d.getDate()).padStart(2, '0') + ' ' +
                                String(d.getHours()).padStart(2, '0') + ':' +
                                String(d.getMinutes()).padStart(2, '0') + ':' +
                                String(d.getSeconds()).padStart(2, '0')
                        }
                    }
                } catch (e) {
                    console.error('Date parsing error', e)
                }

                const id = order.id
                const joules = order.totalCoins || 0
                const amount = order.total || 0
                const method = order.paymentMethod || 'N/A'
                const status = order.status || 'pending'

                // Standard CSV format
                csvContent += `${dateStr},${id},${joules},${amount},${method},${status}\n`
            })

            const fileName = `my_orders_${new Date().toISOString().split('T')[0]}.csv`
            
            // Add BOM for Excel UTF-8 support
            const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" })
            saveAs(blob, fileName)
            toast.success("Orders exported successfully")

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
