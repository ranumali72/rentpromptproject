
'use client'

import { useState, useEffect } from 'react'
import { useTransactionHistory } from '@/app/hooks/use-analytics'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, ArrowRight, ArrowUpRight, ArrowDownLeft, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { Input } from '@/components/ui/input'
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useDebounce } from '@/app/hooks/use-debounce'

export const TransactionsTable = () => {
  const [page, setPage] = useState(1)
  const [filterType, setFilterType] = useState('all') // all, credit, debit
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  
  const debouncedSearch = useDebounce(search, 500)

  // Friendly Labels Mapping
  const CATEGORY_LABELS: Record<string, string> = {
      purchase_coins: 'Purchase Joules',
      gen_cost: 'AI Generation',
      usage_cost: 'Asset Purchase',
      royalty: 'Remix Reward',
      bounty_reward: 'Battle Reward',
      subscription: 'Subscription',
      referral_bonus: 'Referral Bonus'
  }

  const buildQuery = () => {
      const q: any = {}
      if (filterType !== 'all') {
          q['where[type][equals]'] = filterType
      }
      if (category !== 'all') {
          q['where[category][equals]'] = category
      }
      if (debouncedSearch) {
          q['where[description][contains]'] = debouncedSearch
      }
      return q
  }
  
  const { data, isLoading } = useTransactionHistory(page, 10, buildQuery())

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <h3 className="text-lg font-semibold">Transaction History</h3>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-60">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search transactions..." 
                    className="pl-9 h-9 text-sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="flex gap-3 w-full sm:w-auto">
                {/* Type Filter */}
                <Select value={filterType} onValueChange={(val) => { setFilterType(val); setPage(1) }}>
                  <SelectTrigger className="w-full sm:w-[130px] h-9 text-sm">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="credit">Income (+)</SelectItem>
                    <SelectItem value="debit">Expenses (-)</SelectItem>
                  </SelectContent>
                </Select>

                {/* Category Filter */}
                <Select value={category} onValueChange={(val) => { setCategory(val); setPage(1) }}>
                  <SelectTrigger className="w-full sm:w-[150px] h-9 text-sm">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="purchase_coins">Purchase Joules</SelectItem>
                    <SelectItem value="gen_cost">AI Generation</SelectItem>
                    <SelectItem value="usage_cost">Asset Purchase</SelectItem>
                    <SelectItem value="royalty">Remix Reward</SelectItem>
                    <SelectItem value="bounty_reward">Battle Reward</SelectItem>
                  </SelectContent>
                </Select>
            </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm text-left">
            <thead className="[&_tr]:border-b bg-muted/30">
              <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Date</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Description</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Category</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {isLoading ? (
                [...Array(10)].map((_, i) => (
                   <tr key={i} className="border-b h-16 animate-pulse bg-muted/20">
                     <td className="p-4"><div className="h-4 w-24 bg-muted rounded" /></td>
                     <td className="p-4"><div className="h-4 w-48 bg-muted rounded" /></td>
                     <td className="p-4"><div className="h-4 w-24 bg-muted rounded" /></td>
                     <td className="p-4"><div className="h-4 w-16 bg-muted rounded ml-auto" /></td>
                   </tr>
                ))
              ) : data?.docs?.length === 0 ? (
                <tr>
                   <td colSpan={4} className="h-24 text-center text-muted-foreground">No transactions found.</td>
                </tr>
              ) : (
                data?.docs.map((txn: any) => (
                  <motion.tr 
                    key={txn.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <td className="p-4 bg-transparent whitespace-nowrap">{formatDate(txn.createdAt)}</td>
                    <td className="p-4 bg-transparent max-w-[200px] truncate" title={txn.description}>
                        {txn.description}
                    </td>
                    <td className="p-4 bg-transparent">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize 
                        ${txn.type === 'credit' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                        {CATEGORY_LABELS[txn.category] || txn.category?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 bg-transparent text-right font-medium">
                        <div className={`flex items-center justify-end gap-1 font-bold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                           <span>{txn.type === 'credit' ? '+' : '-'}</span>
                           <div className="flex items-center gap-1">
                             <img 
                               src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                               alt="J" 
                               className="w-3.5 h-3.5 object-contain" 
                             />
                             {txn.amount?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                           </div>
                        </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-4 py-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1 || isLoading}
          className="rounded-full shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium min-w-[100px] text-center">
            Page {page} {data?.totalPages ? `of ${data.totalPages}` : ''}
        </span>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setPage(p => (data?.hasNextPage ? p + 1 : p))}
          disabled={!data?.hasNextPage || isLoading}
          className="rounded-full shadow-sm"
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
