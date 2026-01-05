'use client'

import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import { saveAs } from 'file-saver'
import axios from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export const ExportTransactionsButton = ({ dateRange }: { dateRange: string }) => {
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        try {
            let query = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/transactions?limit=5000&depth=0&sort=-createdAt`

            // Calculate Date Filter
            let startDate: Date | null = null
            const now = new Date()

            if (dateRange !== 'all') {
                 startDate = new Date()
                 const days = parseInt(dateRange.replace('d', ''))
                 if (!isNaN(days)) {
                     startDate.setDate(now.getDate() - days)
                 }
            }
            // 'all' = null start date

            if (startDate) {
                query += `&where[createdAt][greater_than_equal]=${startDate.toISOString()}`
            }

            const response = await axios.get(query) 
            const transactions = response.data.docs

            if (!transactions || transactions.length === 0) {
                toast.error("No transactions found for this period")
                setIsExporting(false)
                return
            }

            // CSV Header
            let csvContent = "Date,Description,Type,Category,Amount (Joules),Status\n"

            transactions.forEach((txn: any) => {
                const date = new Date(txn.createdAt).toLocaleDateString() + ' ' + new Date(txn.createdAt).toLocaleTimeString()
                const desc = `"${(txn.description || '').replace(/"/g, '""')}"` 
                const type = txn.type
                const category = txn.category
                const amount = txn.amount
                const status = txn.status || 'completed'

                csvContent += `${date},${desc},${type},${category},${amount},${status}\n`
            })

            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" })
            saveAs(blob, `transactions_${dateRange}_${new Date().toISOString().split('T')[0]}.csv`)
            toast.success("Export successful")

        } catch (error) {
            console.error(error)
            toast.error("Failed to export. Please try again.")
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
            Export
        </Button>
    )
}

