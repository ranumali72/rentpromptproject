'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import axios from 'axios'
import { browserTz } from '@/app/hooks/use-analytics'

interface EarningsCardData {
    title: string
    value: string | number
    tooltipMessage: string
}

export default function EarningsCards({ user }: { user: any }) {
    const [earnings7d, setEarnings7d] = useState<number | null>(null)
    const [earnings28d, setEarnings28d] = useState<number | null>(null)
    const [earningsTotal, setEarningsTotal] = useState<number | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchEarnings = async () => {
            try {
                // Single API call that returns all stats
                const response = await axios.get(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/analytics/quick-stats`,
                    // 7d / 28d are whole calendar days in the viewer's zone (the server defaults to UTC).
                    { params: { tz: browserTz() }, withCredentials: true }
                )

                setEarnings7d(response.data.earnings7d || 0)
                setEarnings28d(response.data.earnings28d || 0)
                setEarningsTotal(response.data.earningsTotal || 0)
            } catch (error) {
                console.error('Failed to fetch earnings:', error)
                setEarnings7d(0)
                setEarnings28d(0)
                setEarningsTotal(0)
            } finally {
                setIsLoading(false)
            }
        }

        fetchEarnings()
    }, [])

    const formatValue = (val: number | null) => {
        if (val === null) return '...'
        return val.toLocaleString(undefined, { maximumFractionDigits: 1 })
    }

    const earningsData: EarningsCardData[] = [
        {
            title: 'Balance',
            value: user?.coinBalance?.toFixed(1) || '0.0',
            tooltipMessage: 'Your Current Balance'
        },
        {
            title: 'Last 7 Days',
            value: formatValue(earnings7d),
            tooltipMessage: 'Earnings from last 7 days'
        },
        {
            title: 'Last 28 Days',
            value: formatValue(earnings28d),
            tooltipMessage: 'Earnings from last 28 days'
        },
        {
            title: 'Total Earnings',
            value: formatValue(earningsTotal),
            tooltipMessage: 'Total earnings from Jan 17, 2026'
        }
    ]

    // Skeleton card component
    const SkeletonCard = ({ title }: { title: string }) => (
        <div className="rounded-lg p-4 bg-[hsl(var(--card))] w-full relative border border-[hsl(var(--border))]">
            <div className="flex items-center space-x-1">
                <span className="text-[hsl(var(--muted-foreground))] font-medium">{title}</span>
            </div>
            <div className="flex items-center mt-2 gap-1">
                <div className="h-9 w-9 rounded-full bg-muted-foreground/20 animate-pulse" />
                <div className="h-7 w-16 bg-muted-foreground/20 rounded animate-pulse" />
            </div>
        </div>
    )

    // Balance card (always available from server)
    const BalanceCard = () => (
        <div className="rounded-lg p-4 bg-[hsl(var(--card))] w-full relative transform transition duration-500 hover:scale-105 hover:shadow-[var(--shadow-xl)] border border-[hsl(var(--border))]">
            <div className="flex items-center space-x-1">
                <span className="text-[hsl(var(--muted-foreground))] font-medium">Balance</span>
            </div>
            <div className="flex items-center mt-2 text-2xl font-bold text-[hsl(var(--foreground))] gap-1">
                <div className="flex -rotate-45">
                    <div className="motion-preset-stretch motion-duration-2000">
                        <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            width={36}
                            height={36}
                            alt="Coin"
                            priority
                        />
                    </div>
                </div>
                {user?.coinBalance?.toFixed(1) || '0.0'}
            </div>
        </div>
    )

    // Earnings card
    const EarningsCard = ({ title, value }: { title: string, value: string }) => (
        <div className="rounded-lg p-4 bg-[hsl(var(--card))] w-full relative transform transition duration-500 hover:scale-105 hover:shadow-[var(--shadow-xl)] border border-[hsl(var(--border))]">
            <div className="flex items-center space-x-1">
                <span className="text-[hsl(var(--muted-foreground))] font-medium">{title}</span>
            </div>
            <div className="flex items-center mt-2 text-2xl font-bold text-[hsl(var(--foreground))] gap-1">
                <div className="flex -rotate-45">
                    <div className="motion-preset-stretch motion-duration-2000">
                        <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            width={36}
                            height={36}
                            alt="Coin"
                            priority
                        />
                    </div>
                </div>
                {value}
            </div>
        </div>
    )

    return (
        <div className="grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6">
            <BalanceCard />
            {isLoading ? (
                <>
                    <SkeletonCard title="Last 7 Days" />
                    <SkeletonCard title="Last 28 Days" />
                    <SkeletonCard title="Total Earnings" />
                </>
            ) : (
                <>
                    <EarningsCard title="Last 7 Days" value={formatValue(earnings7d)} />
                    <EarningsCard title="Last 28 Days" value={formatValue(earnings28d)} />
                    <EarningsCard title="Total Earnings" value={formatValue(earningsTotal)} />
                </>
            )}
        </div>
    )
}

