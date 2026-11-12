'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useInfiniteTransactionHistory } from '@/app/hooks/use-analytics' // Updated hook import
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, ArrowRight, ArrowUpRight, ArrowDownLeft, Search, ChevronLeft, ChevronRight, CheckCircle2, Clock, XCircle, Filter } from 'lucide-react'
import { Skeleton } from "@/components/ui/skeleton"
import Link from 'next/link'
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
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// Friendly Labels Mapping
const CATEGORY_LABELS: Record<string, string> = {
    purchase_joules: 'Purchase Coins',
    purchase_coins: 'Purchase Coins', // Legacy map
    ai_generation: 'AI Generation',
    gen_cost: 'AI Generation', // Legacy map
    ai_game_purchase: 'AI Game Purchase',
    ai_game_reward: 'AI Game Reward',
    app_run: 'App Run',
    app_run_cost: 'App Run', // Legacy
    usage_cost: 'App Run', // Legacy map
    apps_run_earning: 'App Run', // Legacy
    usage_earning: 'App Run', // Legacy map
    prompt_purchase: 'Prompt Purchase',
    asset_purchase: 'Asset Purchase',
    course_purchase: 'Course Purchase',
    workshop_purchase: 'Workshop Purchase',
    royalty: 'Content Sale', // Legacy
    commission: 'Commission',
    battle: 'Battle',
    battle_reward: 'Battle', // Legacy
    remix: 'Remix',
    remix_reward: 'Remix', // Legacy
    payout: 'Payout Request',
    withdrawal: 'Payout Request', // Legacy map
    refund: 'Refund',
    referral: 'Referral Reward',
    referral_bonus: 'Referral Bonus',
    referee_bonus: 'Referral Bonus',
    referral_offer_bonus: 'Referral Bonus',
    bounty_reward: 'Bounty Reward',
    bounty_fee: 'Bounty Burn',
    bounty_burn: 'Bounty Burn', // alias
    bounty_refund: 'Bounty Refund',
    bounty_commission: 'Bounty Commission',
    reveal_reward: 'Prompt Reveal Reward',
    storage_purchase: 'Storage Purchase'
}

/** Statuses that are still in progress (payout requests: submitted / processed; ledger rows: pending). */
const IN_PROGRESS_STATUSES = ['pending', 'ordered', 'submitted', 'processing', 'processed']

interface TransactionsTableProps {
    initialCategory?: string
    isWidget?: boolean
}

export const TransactionsTable = ({ initialCategory = 'all', isWidget = false }: TransactionsTableProps) => {
  const [filterType, setFilterType] = useState('all') // all, credit, debit
  const [category, setCategory] = useState(initialCategory)
  const [search, setSearch] = useState('')
  
  const debouncedSearch = useDebounce(search, 500)
  const observerTarget = useRef<HTMLTableRowElement>(null)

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
  
  // Use Infinite Query
  const { 
      data, 
      fetchNextPage, 
      hasNextPage, 
      isFetchingNextPage, 
      isPending: isLoading,
      isError,
      refetch,
  } = useInfiniteTransactionHistory(20, buildQuery())

  // Flatten pages
  const transactions = useMemo(() => {
    return data?.pages.flatMap(page => page.docs) || []
  }, [data])

  // Infinite Scroll Observer
  useEffect(() => {
    if (isWidget) return // Disable infinite scroll in widget mode

    const observer = new IntersectionObserver(
        (entries) => {
            if (entries[0].isIntersecting && hasNextPage) {
                fetchNextPage()
            }
        },
        { threshold: 0.1 }
    )

    if (observerTarget.current) {
        observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [hasNextPage, fetchNextPage, isWidget])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  // If widget, limit to first 5 items
  const displayTransactions = isWidget ? transactions.slice(0, 5) : transactions

  return (
    <div className="space-y-4">
      {/* Header / Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            {!isWidget && <h3 className="text-lg font-semibold">Transaction History</h3>}
             {/* Use Link if Widget */}
             {isWidget && (
                 <div className="flex items-center justify-between w-full gap-4">
                     <div>
                         <h3 className="text-lg font-semibold">Latest Transactions</h3>
                         {/* Not limited to the dashboard's date range: always your 5 newest rows. */}
                         <p className="text-xs text-muted-foreground">Your 5 most recent, any date</p>
                     </div>
                     <Link href="/dashboard/analytics/view/my-transactions">
                        <div className="text-xs text-muted-foreground h-7 hover:text-primary flex items-center">
                                See Full History <ArrowRight className="w-3 h-3 ml-1" />
                            </div>
                    </Link>
                 </div>
             )}
        </div>
        
        {/* Filters - Hide in widget mode to keep clean, or keep minimal? Let's keep them if user wants to filter dashboard. */}
        {/* Actually, for dashboard widget, usually we just show recent. But keeping filters is fine. */}
        
        <div className={cn("flex flex-col sm:flex-row gap-3 w-full lg:w-auto", isWidget && "hidden")}> 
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
                <Select value={filterType} onValueChange={(val) => setFilterType(val)}>
                  <SelectTrigger className="w-full sm:w-[130px] h-9 text-sm">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="credit">Income</SelectItem>
                    <SelectItem value="debit">Expenses</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={category} onValueChange={(val) => setCategory(val)}>
                  <SelectTrigger className="w-full sm:w-[150px] h-9 text-sm">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="app_run">App Run</SelectItem>
                    <SelectItem value="ai_generation">AI Generation</SelectItem>
                    <SelectItem value="ai_game_purchase">AI Game Purchase</SelectItem>
                    <SelectItem value="ai_game_reward">AI Game Reward</SelectItem>
                    <SelectItem value="prompt_purchase">Prompt Purchase</SelectItem>
                    <SelectItem value="asset_purchase">Asset Purchase</SelectItem>
                    <SelectItem value="course_purchase">Course Purchase</SelectItem>
                    <SelectItem value="workshop_purchase">Workshop Purchase</SelectItem>
                    <SelectItem value="storage_purchase">Storage Purchase</SelectItem>
                    <SelectItem value="purchase_joules">Purchase Coins</SelectItem>
                    <SelectItem value="battle_reward">Battle Reward</SelectItem>
                    <SelectItem value="remix_reward">Remix Reward</SelectItem>
                    <SelectItem value="reveal_reward">Prompt Reveal Reward</SelectItem>
                    <SelectItem value="royalty">Royalty</SelectItem>
                    <SelectItem value="bounty_reward">Bounty Reward</SelectItem>
                    <SelectItem value="bounty_fee">Bounty Burn</SelectItem>
                    <SelectItem value="bounty_refund">Bounty Refund</SelectItem>
                    <SelectItem value="referral">Referral Reward</SelectItem>
                    <SelectItem value="payout">Payout Request</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
            </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="relative w-full overflow-auto scrollbar-hide">
          <table className="w-full caption-bottom text-sm text-left">
            <thead className="[&_tr]:border-b bg-muted/30">
              <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Date</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Description</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-center">Status</th> {/* New Status Column */}
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Category</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {isError && transactions.length === 0 ? (
                <tr>
                   <td colSpan={5} className="h-24 text-center text-muted-foreground">
                     <div className="flex flex-col items-center gap-2">
                       <span>Could not load transactions.</span>
                       <button type="button" onClick={() => refetch()} className="text-xs font-medium text-primary hover:underline">Retry</button>
                     </div>
                   </td>
                </tr>
              ) : isLoading && transactions.length === 0 ? (
                [...Array(isWidget ? 5 : 10)].map((_, i) => (
                   <tr key={i} className="border-b h-16">
                     <td className="p-4"><Skeleton className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" /></td>
                     <td className="p-4"><Skeleton className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-700" /></td>
                     <td className="p-4"><Skeleton className="h-4 w-20 rounded mx-auto bg-slate-200 dark:bg-slate-700" /></td>
                     <td className="p-4"><Skeleton className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" /></td>
                     <td className="p-4"><Skeleton className="h-4 w-16 rounded ml-auto bg-slate-200 dark:bg-slate-700" /></td>
                   </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                   <td colSpan={5} className="h-24 text-center text-muted-foreground">No transactions found.</td>
                </tr>
              ) : (
                <>
                    {displayTransactions.map((txn: any) => (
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
                        <td className="p-4 bg-transparent text-center">
                            {/* Status Badge */}
                            <Badge variant="outline" className={cn(
                                "capitalize px-2 py-0.5 w-fit mx-auto",
                                (txn.status === 'completed' || txn.status === 'paid') ? "bg-transparent text-green-700 dark:text-green-400" :
                                IN_PROGRESS_STATUSES.includes(txn.status) ? "bg-transparent text-amber-500 dark:text-amber-400" :
                                "bg-transparent text-red-500 dark:text-red-400"
                            )}>
                                {txn.status || 'completed'}
                            </Badge>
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
                                {Math.abs(txn.amount || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                <img 
                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                                    alt="J" 
                                    className="w-3.5 h-3.5 object-contain" 
                                />
                                </div>
                            </div>
                        </td>
                    </motion.tr>
                    ))}
                    
                    {/* Infinite Scroll Anchor (Only if not widget and has more) */}
                    {!isWidget && hasNextPage && (
                        <tr ref={observerTarget}>
                            <td colSpan={5} className="h-16 text-center text-muted-foreground">
                                <div className="flex items-center justify-center gap-2 text-sm">
                                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                    Loading more...
                                </div>
                            </td>
                        </tr>
                    )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Pagination Controls Removed - Infinite Scroll used instead */}
    </div>
  )
}
