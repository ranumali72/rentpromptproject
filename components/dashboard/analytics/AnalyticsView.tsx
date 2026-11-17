'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { StatsCards } from './StatsCards'
import { EarningsTrendChart } from './EarningsTrendChart'
import { FinancePieChart } from './FinancePieChart'
import { TransactionsTable } from './TransactionsTable'
import { ExportTransactionsButton } from './ExportTransactionsButton'
import { CreatorPerformance } from './CreatorPerformance'
import { EarningsReconciliation } from './EarningsReconciliation'
import { useAnalyticsFilter, useAnalyticsStats } from '@/app/hooks/use-analytics'
import TopHeader from "@/components/ui/topheader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sparkles, ShieldAlert, PieChart, Calendar, Activity } from "lucide-react"
import { AdminAnalyticsView } from './AdminAnalyticsView'
import { HealthDashboard } from './health/HealthDashboard'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { OrderHistoryTable } from './OrderHistoryTable'

export default function AnalyticsView({ user }: { user: any }) {
  // The date range lives in the URL (?range=&from=&to=&tz=) and is shared with the admin portal.
  // The creator overview only supports these presets; anything else (custom, 24h...) shows 30d.
  const filter = useAnalyticsFilter()
  type CreatorRange = '7d' | '30d' | '60d' | '90d' | '180d' | '365d' | 'all'
  const dateRange: CreatorRange = (['7d', '30d', '90d', '365d', 'all'] as readonly string[]).includes(filter.range) ? (filter.range as CreatorRange) : '30d'
  const setDateRange = (v: string) => filter.setFilter({ range: v })

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname() // Need to import this

  // Initialize from URL param or default to overview. Falls back to 'overview'
  // for ANY value that isn't one of this Tabs' own three TabsTrigger/TabsContent
  // values below — Radix sets `value` on the root regardless of whether a
  // matching trigger/content exists, so an unrecognized tab (a typo, a stale
  // link, or — the case that first surfaced this — the Health dashboard's OWN
  // inner sub-tabs like ?tab=errors, which share this same query param name but
  // belong to a nested Tabs instance one level down) renders a blank page
  // instead of falling back. "admin" and "health" are further gated to admins
  // only, same reasoning: no matching trigger/content for a non-admin.
  const VALID_TABS = ['overview', 'admin', 'health'] as const
  const resolveTab = (tab: string) => {
    if (!(VALID_TABS as readonly string[]).includes(tab)) return 'overview'
    return (tab === 'admin' || tab === 'health') && user?.role !== 'admin' ? 'overview' : tab
  }
  const initialTab = resolveTab(searchParams.get('tab') || "overview")
  const [activeTab, setActiveTab] = useState(initialTab)

  // Sync state if URL changes (e.g. back button)
  useEffect(() => {
    const currentTab = resolveTab(searchParams.get('tab') || "overview")
    if (currentTab !== activeTab) {
        setActiveTab(currentTab)
    }
  }, [searchParams, user?.role])
  
  const handleTabChange = (val: string) => {
      setActiveTab(val)
      // Update URL without reloading
      const params = new URLSearchParams(searchParams.toString())
      params.set('tab', val)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }
  
  const { data: stats, isPending: isLoading, isError, refetch, isFetching } = useAnalyticsStats(dateRange, { enabled: activeTab === 'overview', tz: filter.tz })

  return (
    <div className="h-full flex flex-col bg-background">
      <TopHeader user={user} title="Analytics & Earnings" />
      <div className="h-full px-2 py-3 sm:px-4 sm:py-4 md:px-6 md:py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-secondary-foreground">
                    Financial Overview
                </h1>
                <p className="text-sm md:text-base text-muted-foreground text-wrap sm:max-w-full">
                    Track your net worth, earnings, and platform activity in one place.
                </p>
            </div>
            <div className="flex items-center gap-2 self-start md:self-center">
                 {activeTab === 'overview' && (
                 <Select value={dateRange} onValueChange={(v: string) => setDateRange(v)}>
                    <SelectTrigger className="w-[160px]">
                        <Calendar className="w-4 h-4 mr-2" />
                        <SelectValue placeholder="Select Range" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="7d">Last 7 Days</SelectItem>
                        <SelectItem value="30d">Last 30 Days</SelectItem>
                        <SelectItem value="90d">Last 90 Days</SelectItem>
                        <SelectItem value="365d">Last 365 Days</SelectItem>
                        <SelectItem value="all">All Time</SelectItem>
                    </SelectContent>
                 </Select>
                 )}
                 {/* The admin portal has its own range/timezone control and export (AdminAnalyticsView). */}
                 {activeTab !== 'admin' && (
                   <ExportTransactionsButton 
                      dateRange={dateRange} 
                      userId={user?.id} 
                      isAdminExport={false} 
                   />
                 )}
            </div>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-6">
            {user?.role === 'admin' && (
            <div className="flex flex-col gap-2 border-b border-border/40 md:flex-row md:items-center md:justify-between">
            <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <TabsList className="bg-transparent p-0 w-inline-flex min-w-full md:min-w-0 justify-start rounded-none h-auto">
                    <TabsTrigger 
                        value="overview" 
                        className="flex items-center gap-2 px-4 py-3 md:px-6 min-w-[120px] justify-center rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none transition-none"
                    >
                        <Sparkles className="w-4 h-4" />
                        Creator Portal
                    </TabsTrigger>
                    <TabsTrigger
                        value="admin"
                        className="flex items-center gap-2 px-4 py-3 md:px-6 min-w-[120px] justify-center rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none transition-none"
                    >
                        <ShieldAlert className="w-4 h-4" />
                        Admin Portal
                    </TabsTrigger>
                    <TabsTrigger
                        value="health"
                        className="flex items-center gap-2 px-4 py-3 md:px-6 min-w-[120px] justify-center rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none transition-none"
                    >
                        <Activity className="w-4 h-4" />
                        System Health
                    </TabsTrigger>
                </TabsList>
            </div>
            {/* Admin Portal puts its "View all analytics" / "Notify User" actions here (see AdminAnalyticsView). */}
            <div id="admin-portal-actions" className="flex flex-wrap items-center gap-2 pb-2 md:pb-0" />
            </div>
            )}

            {/* UNIFIED OVERVIEW CONTENT */}
            <TabsContent value="overview" className="space-y-8 outline-none animate-in fade-in-50 duration-500">
                {isError && !stats ? (
                <div className="rounded-xl border bg-card p-8 flex flex-col items-center justify-center gap-3 text-center">
                    <p className="font-semibold">Could not load your analytics</p>
                    <p className="text-sm text-muted-foreground max-w-sm">
                        Your numbers are not zero: the request failed. Try again in a moment.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="px-4 py-2 rounded-md border text-sm font-medium hover:bg-muted disabled:opacity-50"
                    >
                        {isFetching ? 'Retrying…' : 'Retry'}
                    </button>
                </div>
                ) : (<>
                {/* 1. Key Financial Stats */}
                <StatsCards stats={stats} isLoading={isLoading} variant="all" dateRange={dateRange} />

                {/* 1.5 Market Opportunities (Creator Hints) - DEFERRED FOR NEXT RELEASE */}
                {/* <MarketOpportunities /> */}

                {/* 2. Charts Section */}
                <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <EarningsTrendChart data={stats?.earningsTrend} isLoading={isLoading} dateRange={dateRange} />
                    </div>
                     <div className="lg:col-span-1">
                        <FinancePieChart 
                             incomeData={stats?.incomeSources} 
                             expenseData={stats?.expenseSources} 
                             isLoading={isLoading} 
                         />
                    </div>
                </div>

                {/* 2.5 Where Total Earnings came from: item tables + other earnings (Joules), course sales (₹) */}
                <EarningsReconciliation stats={stats} isLoading={isLoading} />

                {/* 3. Creator Performance Section */}
                <div className="rounded-xl bg-muted/10 p-1">
                     <CreatorPerformance stats={stats?.creatorStats} inventory={stats?.inventory} isLoading={isLoading} user={user} dateRange={dateRange} tz={filter.tz} />
                </div>

                {/* 4. Transaction History */}
                <div className="space-y-4">
                     {/* <h2 className="text-xl font-bold tracking-tight px-1">Recent Transactions</h2> */}
<TransactionsTable isWidget={true} />
                </div>

                {/* 5. Order History-> commented out for users*/}
{/* <OrderHistoryTable isWidget={true} /> */}
                </>)}

            </TabsContent>

            {/* ADMIN PORTAL CONTENT */}
            {user?.role === 'admin' && (
                <TabsContent value="admin" className="space-y-6 outline-none">
                    <AdminAnalyticsView />
                </TabsContent>
            )}

            {/* SYSTEM HEALTH CONTENT — independent of dateRange; the health
                dashboard has its own 1h/24h/7d range selector (see OBSERVABILITY.md). */}
            {user?.role === 'admin' && (
                <TabsContent value="health" className="space-y-6 outline-none animate-in fade-in-50 duration-500">
                    <HealthDashboard />
                </TabsContent>
            )}

        </Tabs>

      </div>
    </div>
  )
}
