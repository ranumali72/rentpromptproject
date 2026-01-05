import { motion } from 'framer-motion'
import { formatPrice } from '@/lib/utils'

interface RevenueChartProps {
  data: Array<{ source: string; amount: number }>
  isLoading: boolean
}

export const RevenueChart = ({ data, isLoading }: RevenueChartProps) => {
  const maxVal = Math.max(...(data?.map(d => d.amount) || [0]), 1)

  if (isLoading) {
    return <div className="h-64 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
  }

  if (!data || data.length === 0) {
      return (
          <div className="h-64 rounded-xl border bg-card p-6 flex items-center justify-center text-muted-foreground">
              No revenue data available yet.
          </div>
      )
  }

  return (
    <div className="h-full rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="text-lg font-semibold mb-6">Funds Breakdown</h3>
      <div className="space-y-4">
        {data.map((item, i) => (
          <div key={item.source} className="group">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="capitalize font-medium text-muted-foreground">
                {item.source === 'rapps' ? 'AI Apps' : 
                 item.source === 'orders' ? 'Top-ups' : 
                 item.source === 'community-generations' ? 'Rewards' : 
                 item.source}
              </span>
              <span className="font-bold flex items-center gap-1">
                 <img 
                   src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                   alt="Joules" 
                   className="w-3 h-3 object-contain" 
                 />
                 {item.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-secondary/20">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(item.amount / maxVal) * 100}%` }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                    item.source === 'rapps' ? 'bg-purple-500' :
                    item.source === 'products' ? 'bg-blue-500' :
                    item.source === 'courses' ? 'bg-emerald-500' :
                    'bg-amber-500'
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
