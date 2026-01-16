import { motion } from 'framer-motion'
import { DollarSign, Wallet, TrendingUp, TrendingDown, Clock, Landmark } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { Skeleton } from "@/components/ui/skeleton"

interface StatsProps {
  stats: {
    netWorth: number
    totalEarnings: number
    totalSpends: number
    pendingAmount: number
    totalWithdrawn: number
  }
  isLoading: boolean
  variant?: 'all' | 'creator'
  dateRange?: '7d' | '30d' | '60d' | '90d' | '180d' | '365d' | 'all'
}

// Helper function to get human-readable date range label
const getDateRangeLabel = (dateRange?: string): string => {
  switch (dateRange) {
    case '7d': return 'Last 7 Days'
    case '30d': return 'Last 30 Days'
    case '60d': return 'Last 60 Days'
    case '90d': return 'Last 90 Days'
    case '180d': return 'Last 180 Days'
    case '365d': return 'Last 365 Days'
    case 'all': return 'All Time'
    default: return 'Selected Period'
  }
}

export const StatsCards = ({ stats, isLoading, variant = 'all', dateRange }: StatsProps) => {
  const dateLabel = getDateRangeLabel(dateRange)
  const allCards = [
    {
      id: 'netWorth',
      title: 'Current Balance',
      value: stats?.netWorth || 0,
      icon: Wallet,
      color: 'bg-blue-500/10 text-blue-500',
      desc: 'Available Wallet Balance' // Explicit "Wallet"
    },
    {
      id: 'earnings',
      title: 'Total Earnings',
      value: stats?.totalEarnings || 0,
      icon: TrendingUp,
      color: 'bg-green-500/10 text-green-500',
      desc: `Earnings - ${dateLabel}`
    },
    {
      id: 'spends',
      title: 'Total Spends',
      value: stats?.totalSpends || 0,
      icon: TrendingDown,
      color: 'bg-red-500/10 text-red-500',
      desc: `Spends - ${dateLabel}`
    },
    {
      id: 'payout',
      title: 'Pending Payout',
      value: stats?.pendingAmount || 0,
      icon: Clock,
      color: 'bg-amber-500/10 text-amber-500',
      desc: 'Processing Requests'
    },
    {
      id: 'withdrawn',
      title: 'Total Withdrawn',
      value: stats?.totalWithdrawn || 0,
      icon: Landmark,
      color: 'bg-purple-500/10 text-purple-500',
      desc: `Completed Payouts - ${dateLabel}`
    }
  ]

  const cards = variant === 'creator' 
    ? allCards.filter(c => ['earnings', 'payout'].includes(c.id))
    : allCards

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="rounded-xl border bg-card/50 p-6 shadow-sm h-[130px] flex flex-col justify-between">
            <div className="flex items-center justify-between space-y-0 pb-2">
               <Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-700" />
               <Skeleton className="h-8 w-8 rounded-full bg-primary/10" />
            </div>
            <div className="space-y-2">
               <Skeleton className="h-7 w-32 bg-slate-200 dark:bg-slate-700" />
               <Skeleton className="h-3 w-24 bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="relative overflow-hidden rounded-xl border bg-card/50 p-6 shadow-sm backdrop-blur-sm transition-all hover:shadow-md hover:bg-card/80 group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="flex items-center justify-between space-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
            <div className={`p-2 rounded-full ${card.color}`}>
              <card.icon className="h-4 w-4" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
             <h2 className="text-2xl font-bold flex items-center gap-2 text-secondary-foreground">
               {card.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
               <img 
                 src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                 className="w-5 h-5 object-contain"
                 alt="Joules"
               />
             </h2>
             <p className="text-xs text-muted-foreground">{card.desc}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
