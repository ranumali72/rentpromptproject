'use client'

import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import { saveAs } from 'file-saver'
import axios from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'

interface ExportAnalyticsButtonProps {
    type: string
    dateRange: string
}

export const ExportAnalyticsButton = ({ type, dateRange }: ExportAnalyticsButtonProps) => {
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        try {
            // Fetch all data for the selected type and range
            // Using a high limit to get everything
            const response = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/analytics/admin`, {
                params: {
                    type,
                    limit: 10000, // Fetch up to 10k items
                    range: dateRange
                },
                withCredentials: true
            })

            const data = response.data.docs

            if (!data || data.length === 0) {
                toast.error("No data found for this period.")
                setIsExporting(false)
                return
            }

            // Define columns based on type
            let csvContent = ""
            
            // Common headers
            const commonHeaders = ["ID", "Name"]
            let headers = [...commonHeaders]

            if (type === 'purchasers' || type === 'spenders' || type === 'creators' || type === 'community_earners') {
                headers.push("Amount", "Email")
            } else if (type === 'assets' || type === 'courses' || type === 'workshops') {
                 headers.push("Sales", "Views", "Earnings")
            } else if (type === 'apps') {
                headers.push("Runs", "Views", "Earnings")
            } else if (type === 'models') {
                headers.push("Usage")
            } else if (type === 'prompts') {
                headers.push("Sales", "Earnings", "Price")
            } else if (type === 'battles') {
                headers.push("Votes", "Battles Participated", "Earnings")
            } else if (type === 'remixes') {
                headers.push("Likes", "Earnings")
            } else if (type === 'blogs') {
                headers.push("Views")
            } else if (type === 'contact_queries') {
                headers = ["ID", "User Name", "Email", "Query", "Date"]
            } else if (type === 'referrers') {
                headers.push("Refs Count", "Earnings")
            } else if (type === 'payouts') {
                headers = ["ID", "Account Holder", "Method", "Details", "Amount", "Status", "Date"]
            }

            csvContent += headers.join(",") + "\n"

            data.forEach((item: any) => {
                const row = []
                row.push(item.id)
                // Escape quotes in name
                row.push(`"${(item.name || '').replace(/"/g, '""')}"`)

                if (type === 'purchasers' || type === 'spenders' || type === 'creators' || type === 'community_earners') {
                    row.push(item.value)
                    row.push(item.email || 'N/A')
                } else if (type === 'assets' || type === 'courses' || type === 'workshops') {
                    // Value is sales
                    row.push(item.value)
                    row.push(item.views || 0)
                    row.push(item.earnings || 0)
                } else if (type === 'apps') {
                    // Value is runs
                    row.push(item.value)
                    row.push(item.views || 0)
                    row.push(item.earnings || 0)
                } else if (type === 'models') {
                    // Value is usage
                    row.push(item.value)
                } else if (type === 'prompts') {
                     // Value is sales
                     row.push(item.value)
                     row.push(item.earnings || 0)
                     row.push(item.price || 0)
                } else if (type === 'battles') {
                    // Value is votes
                    row.push(item.value)
                    row.push(item.battles || 0)
                    row.push(item.earnings || 0)
                } else if (type === 'remixes') {
                    // Value is likes
                    row.push(item.value)
                    row.push(item.earnings || 0)
                } else if (type === 'blogs') {
                    // Value is views
                    row.push(item.value)
                } else if (type === 'contact_queries') {
                    row.length = 0 // Reset
                    row.push(item.id)
                    row.push(`"${(item.userName || 'Anonymous').replace(/"/g, '""')}"`)
                    row.push(item.email || '')
                    row.push(`"${(item.query || '').replace(/"/g, '""')}"`)
                    row.push(new Date(item.createdAt).toLocaleDateString())
                } else if (type === 'referrers') {
                    // Value is earnings, but we also have referredCount
                    row.push(item.referredCount || 0)
                    row.push(item.earnings || item.value || 0)
                } else if (type === 'payouts') {
                    // Reset row to match headers directly
                    // headers = ["ID", "Account Holder", "Method", "Details", "Amount", "Status", "Date"]
                    row.length = 0 
                    row.push(item.id)
                    row.push(`"${(item.accountHolderName || item.name || '').replace(/"/g, '""')}"`)
                    row.push(item.method || 'Unknown')
                    row.push(`"${(item.methodDetails || '').replace(/"/g, '""')}"`)
                    row.push(item.amount || 0)
                    row.push(item.status || 'pending')
                    row.push(new Date(item.createdAt).toLocaleDateString())
                }

                csvContent += row.join(",") + "\n"
            })

            const fileName = `analytics_${type}_${dateRange}_${new Date().toISOString().split('T')[0]}.csv`
            // Add BOM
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
            className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
        >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export CSV
        </Button>
    )
}
