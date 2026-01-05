import { motion } from 'framer-motion'
import { formatPrice } from '@/lib/utils'

interface ExpenseChartProps {
  data: Array<{ source: string; amount: number }>
  isLoading: boolean
}

export const ExpenseChart = ({ data, isLoading }: ExpenseChartProps) => {
  const maxVal = Math.max(...(data?.map(d => d.amount) || [0]), 1)

  if (isLoading) {
    return <div className="h-64 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
  }

  if (!data || data.length === 0) {
      return (
          <div className="h-64 rounded-xl border bg-card p-6 flex items-center justify-center text-muted-foreground">
              No expense data available yet.
          </div>
      )
  }

  // Helper to get readable labels
  const getLabel = (source: string) => {
      switch(source) {
          case 'gen_cost': return 'AI Generation';
          case 'usage_cost': return 'Asset Purchases';
          case 'purchase': return 'Storage/Misc';
          case 'bounty_reward': return 'Bounty Funding';
          case 'bounty_fee': return 'Bounty Fees';
          default: return source.replace('_', ' ');
      }
  }

  return (
    <div className="h-full rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="text-lg font-semibold mb-6">Expense Breakdown</h3>
      <div className="space-y-4">
        {data.map((item, i) => (
          <div key={item.source} className="group">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="capitalize font-medium text-muted-foreground">
                {getLabel(item.source)}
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
                    i === 0 ? 'bg-red-500' :
                    i === 1 ? 'bg-orange-500' :
                    i === 2 ? 'bg-amber-500' :
                    'bg-yellow-500'
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
