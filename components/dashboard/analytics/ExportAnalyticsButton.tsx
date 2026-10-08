'use client'

import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import axios from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'
import { useWindowParams, dayInTz, fetchAllPages } from '@/app/hooks/use-analytics'
import { downloadCsv, toCsv, type CsvValue } from '@/lib/csv'

interface ExportAnalyticsButtonProps {
    type: string
}

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

/** Column set per list type: header + how to read it off a row of that list. */
const COLUMNS: Record<string, [string, (i: any, tz: string) => CsvValue][]> = {
    money: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Amount', (i) => i.value], ['Email', (i) => i.email || 'N/A']],
    sales: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Sales', (i) => i.value], ['Views', (i) => i.views || 0], ['Earnings', (i) => i.earnings || 0]],
    apps: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Runs', (i) => i.value], ['Views', (i) => i.views || 0], ['Earnings', (i) => i.earnings || 0]],
    models: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Usage (lifetime)', (i) => i.value]],
    prompts: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Sales', (i) => i.value], ['Earnings', (i) => i.earnings || 0], ['Price', (i) => i.price || 0]],
    battles: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Votes', (i) => i.value], ['Battles Participated', (i) => i.battles || 0], ['Earnings', (i) => i.earnings || 0]],
    remixes: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Likes', (i) => i.value], ['Earnings', (i) => i.earnings || 0]],
    blogs: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Views', (i) => i.value]],
    referrers: [['ID', (i) => i.id], ['Name', (i) => i.name], ['Refs Count', (i) => i.referredCount || 0], ['Earnings', (i) => i.earnings || i.value || 0]],
    contact_queries: [
        ['ID', (i) => i.id], ['User Name', (i) => i.userName || 'Anonymous'], ['Email', (i) => i.email || ''],
        ['Query', (i) => i.query || ''], ['Date', (i, tz) => dayInTz(i.createdAt, tz)],
    ],
    payouts: [
        ['ID', (i) => i.id], ['Account Holder', (i) => i.accountHolderName || i.name || ''], ['Method', (i) => i.method || 'Unknown'],
        ['Details', (i) => i.methodDetails || ''], ['Amount', (i) => i.amount || 0], ['Status', (i) => i.status || 'pending'],
        ['Date', (i, tz) => dayInTz(i.createdAt, tz)],
    ],
}

const COLUMN_SET: Record<string, string> = {
    purchasers: 'money', spenders: 'money', creators: 'money', community_earners: 'money',
    assets: 'sales', courses: 'sales', workshops: 'sales',
    apps: 'apps', models: 'models', prompts: 'prompts', battles: 'battles', remixes: 'remixes', blogs: 'blogs',
    referrers: 'referrers', contact_queries: 'contact_queries', payouts: 'payouts',
}

const REFERRAL_HEADERS = ['Referrer Name', 'Email', 'Referral Code', 'Period Refs', 'Period Earned', 'Referee Name', 'Referee Email', 'Joined Date', 'Verified', 'Purchased']

export const ExportAnalyticsButton = ({ type }: ExportAnalyticsButtonProps) => {
    const w = useWindowParams()
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        try {
            // The endpoints cap the page size (100 / 500), so page through everything in the window.
            const all = type === 'referral_details'
                ? await fetchAllPages(
                    async (page) => (await axios.get(`${API}/api/users/admin-referrals`, { params: { page, limit: 100, ...w }, withCredentials: true })).data,
                    (res) => (res?.success ? res.data?.docs : []),
                    (res) => !!res?.data?.hasNextPage,
                )
                : await fetchAllPages(
                    async (page) => (await axios.get(`${API}/api/analytics/admin`, { params: { type, page, limit: 500, ...w }, withCredentials: true })).data,
                    (res) => res?.docs,
                    (res) => !!res?.hasNextPage,
                )
            const data: any[] = all.docs
            if (!data || data.length === 0) {
                toast.error('No data found for this period.')
                return
            }

            let headers: string[]
            const rows: CsvValue[][] = []
            if (type === 'referral_details') {
                headers = REFERRAL_HEADERS
                for (const item of data) {
                    const head: CsvValue[] = [item.name || '', item.email || '', item.referralCode || '', item.referralCounts || 0, item.referralTotalEarned || 0]
                    if (item.referees?.length) {
                        for (const r of item.referees) rows.push([...head, r.name || '', r.email || '', dayInTz(r.joinedAt, w.tz), r.isVerified ? 'Yes' : 'No', r.hasPurchased ? 'Yes' : 'No'])
                    } else {
                        rows.push([...head, '', '', '', '', ''])
                    }
                }
            } else {
                const cols = COLUMNS[COLUMN_SET[type] ?? 'blogs']
                headers = cols.map(([h]) => h)
                for (const item of data) rows.push(cols.map(([, get]) => get(item, w.tz)))
            }

            const windowTag = w.range === 'custom' && w.from && w.to ? `${w.from}_to_${w.to}` : w.range
            downloadCsv(`analytics_${type}_${windowTag}_${dayInTz(new Date(), w.tz)}.csv`, toCsv(headers, rows))
            if (all.capped) toast.warning('Export stopped at the 500-page safety limit, so it may be incomplete. Narrow the date range and export again.')
            else toast.success(`Exported ${rows.length.toLocaleString()} row${rows.length === 1 ? '' : 's'}`)
        } catch (error) {
            console.error(error)
            toast.error('Failed to export. Please try again.')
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
            className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
        >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export CSV
        </Button>
    )
}
