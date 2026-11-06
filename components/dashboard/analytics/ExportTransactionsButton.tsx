'use client'

import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import axios from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'
import { useWindowParams, dayInTz, dateTimeInTz, fetchAllPages } from '@/app/hooks/use-analytics'
import { downloadCsv, toCsv, type CsvValue } from '@/lib/csv'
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
            
            const tz = w.tz
            const windowQ = [
                ...(startDate ? [`where[createdAt][greater_than_equal]=${encodeURIComponent(startDate.toISOString())}`] : []),
                ...(endDate ? [`where[createdAt][less_than]=${encodeURIComponent(endDate.toISOString())}`] : []),
            ].join('&')
            const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
            // Creator: the history endpoint is scoped to the signed-in user server side, matches the user as BOTH id
            // forms (legacy string rows too) and shows a payout once (with its status), like the Transactions table.
            // Admin: every user's ledger rows. Both are paged until the server says there is no next page.
            const pageUrl = (page: number) => isAdminExport
                ? `${base}/api/transactions?limit=500&depth=0&sort=-createdAt&page=${page}${windowQ ? `&${windowQ}` : ''}`
                : `${base}/api/analytics/history?limit=200&page=${page}${windowQ ? `&${windowQ}` : ''}`
            const all = await fetchAllPages(
                async (page) => (await axios.get(pageUrl(page), { withCredentials: true })).data,
                (res) => res?.docs,
                (res) => !!res?.hasNextPage,
            )
            const transactions = all.docs

            if (!transactions || transactions.length === 0) {
                if (effectiveRange !== 'all') {
                    toast.error("No transactions found for this period. Try selecting 'All Time'.")
                } else {
                    toast.error("No transactions found on your account.")
                }
                setIsExporting(false)
                return
            }

            // Dates in the export's own zone (the window's), never the browser's; cells go through the
            // formula-injection guard in toCsv.
            const headers = [`Date (${tz})`, 'Description', 'Type', 'Category', 'Amount', 'Status']
            const rows: CsvValue[][] = transactions.map((txn: any) => [
                txn.createdAt ? dateTimeInTz(txn.createdAt, tz) || 'N/A' : 'N/A',
                txn.description || '',
                txn.type,
                txn.category,
                Number(txn.amount) || 0,
                txn.payoutStatus || txn.status || 'completed',
            ])

            const windowTag = isAdminExport && w.range === 'custom' && w.from && w.to ? `${w.from}_to_${w.to}` : effectiveRange
            const fileName = `transactions_${windowTag}_${dayInTz(new Date(), tz)}_${tz.replace(/\//g, '-')}.csv`
            downloadCsv(fileName, toCsv(headers, rows))
            if (all.capped) {
                toast.warning(`Exported the first ${transactions.length.toLocaleString()} rows; narrow the date range for the rest.`)
            } else {
                toast.success("Export successful")
            }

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

