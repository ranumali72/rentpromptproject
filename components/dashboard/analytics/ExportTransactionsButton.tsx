'use client'

import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import { saveAs } from 'file-saver'
import axios from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'
import { useWindowParams, dayInTz } from '@/app/hooks/use-analytics'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/** Start (UTC instant) of calendar day `day` (YYYY-MM-DD) in the IANA zone `tz`. */
const dayStartInTz = (day: string, tz: string): Date => {
    const [y, m, d] = day.split('-').map(Number)
    const utcGuess = Date.UTC(y, m - 1, d)
    const offsetAt = (ms: number) => {
        const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms))
        const g = (t: string) => Number(p.find((x) => x.type === t)?.value)
        return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - ms
    }
    let t = utcGuess - offsetAt(utcGuess)
    t = utcGuess - offsetAt(t)
    return new Date(t)
}

export const ExportTransactionsButton = ({ dateRange = 'all', userId, isAdminExport = false }: { dateRange?: string, userId?: string, isAdminExport?: boolean }) => {
    // Admin export follows the shared analytics window (tz-aware); creator export keeps its own dateRange preset.
    const w = useWindowParams()
    const effectiveRange = isAdminExport ? w.range : dateRange
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        try {
            // Calculate Date Filter
            let startDate: Date | null = null
            const now = new Date()

            let endDate: Date | null = null

            if (isAdminExport) {
                if (w.range === 'custom' && w.from && w.to) {
                    startDate = dayStartInTz(w.from, w.tz)
                    const next = new Date(Date.UTC(Number(w.to.slice(0, 4)), Number(w.to.slice(5, 7)) - 1, Number(w.to.slice(8, 10)) + 1))
                    endDate = dayStartInTz(next.toISOString().slice(0, 10), w.tz)
                } else if (w.range === '24h') {
                    startDate = new Date(now.getTime() - 86_400_000)
                } else if (w.range !== 'all') {
                    const days = parseInt(w.range.replace('d', ''))
                    if (!isNaN(days)) {
                        const today = dayInTz(now, w.tz)
                        const first = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, Number(today.slice(8, 10)) - (days - 1)))
                        startDate = dayStartInTz(first.toISOString().slice(0, 10), w.tz)
                    }
                }
            } else if (dateRange !== 'all') {
                 // Same window as the creator dashboard: N whole calendar days incl. today, in the viewer's zone.
                 const days = parseInt(dateRange.replace('d', ''))
                 if (!isNaN(days)) {
                     const today = dayInTz(now, w.tz)
                     const first = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, Number(today.slice(8, 10)) - (days - 1)))
                     startDate = dayStartInTz(first.toISOString().slice(0, 10), w.tz)
                 }
            }
            // 'all' = null start date
            
            // Build Query
            // Explicitly filter by USER ID to ensure we only get this user's data
            let query = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/transactions?limit=5000&depth=0&sort=-createdAt`
            
            // Standard Payload REST syntax: where[field][operator]=value
            // We use [&] to separate params.
            
            // Only filter by user if it's NOT an admin export AND we have a userId
            if (!isAdminExport && userId) {
                query += `&where[user][equals]=${userId}`
            }

            if (startDate) {
                // strict ISO date string
                query += `&where[createdAt][greater_than_equal]=${startDate.toISOString()}`
            }
            if (endDate) {
                query += `&where[createdAt][less_than]=${endDate.toISOString()}`
            }


            const response = await axios.get(query, { withCredentials: true }) 
            const transactions = response.data.docs

            if (!transactions || transactions.length === 0) {
                if (effectiveRange !== 'all') {
                    toast.error("No transactions found for this period. Try selecting 'All Time'.")
                } else {
                    toast.error("No transactions found on your account.")
                }
                setIsExporting(false)
                return
            }

            // CSV Header
            let csvContent = "Date,Description,Type,Category,Amount,Status\n"

            transactions.forEach((txn: any, index: number) => {
                let dateStr = 'N/A'
                try {
                    if (txn.createdAt) {
                        const d = new Date(txn.createdAt)
                        if (!isNaN(d.getTime())) {
                             dateStr = d.getFullYear() + '-' +
                                String(d.getMonth() + 1).padStart(2, '0') + '-' +
                                String(d.getDate()).padStart(2, '0') + ' ' +
                                String(d.getHours()).padStart(2, '0') + ':' +
                                String(d.getMinutes()).padStart(2, '0') + ':' +
                                String(d.getSeconds()).padStart(2, '0')
                        } else {
                            console.warn(`[Export] Row ${index}: Invalid Date - ${txn.createdAt}`)
                        }
                    } else {
                         console.warn(`[Export] Row ${index}: Missing createdAt`)
                    }
                } catch (e) {
                    console.error(`[Export] Date Error Row ${index}:`, e)
                }
                
                // Let's ensure description is safe
                const desc = `"${(txn.description || '').replace(/"/g, '""')}"` 
                const type = txn.type
                const category = txn.category
                const amount = txn.amount
                const status = txn.status || 'completed'

                // Using standard CSV format. 
                csvContent += `${dateStr},${desc},${type},${category},${amount},${status}\n`
            })


            const windowTag = isAdminExport && w.range === 'custom' && w.from && w.to ? `${w.from}_to_${w.to}` : effectiveRange
            const fileName = `transactions_${windowTag}_${dayInTz(new Date(), isAdminExport ? w.tz : Intl.DateTimeFormat().resolvedOptions().timeZone)}.csv`
            // Add BOM (Byte Order Mark) \uFEFF so Excel treats it as UTF-8 handles special chars better
            const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" })
            saveAs(blob, fileName)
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

