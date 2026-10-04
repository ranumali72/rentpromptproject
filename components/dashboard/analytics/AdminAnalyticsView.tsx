'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { Activity, ArrowRight, Boxes, LayoutDashboard, Loader2, RefreshCw, Settings2, Swords, TrendingUp, Users, Wallet } from 'lucide-react'
import { useAdminStats } from '@/app/hooks/use-analytics'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { NotifyUserModal } from './NotifyUserModal'
import { CommunityTab } from './admin/tabs/CommunityTab'
import { ContentTab } from './admin/tabs/ContentTab'
import { GrowthTab } from './admin/tabs/GrowthTab'
import { OperationsTab } from './admin/tabs/OperationsTab'
import { OverviewTab } from './admin/tabs/OverviewTab'
import { RevenueTab } from './admin/tabs/RevenueTab'
import { rangeLabel } from './admin/ui'
import { ApprovalsBadge } from './wallet/approvalsWaiting'
import { WalletTab } from './wallet/WalletTab'

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'revenue', label: 'Revenue', icon: TrendingUp },
  { id: 'growth', label: 'Users & growth', icon: Users },
  { id: 'content', label: 'Content', icon: Boxes },
  { id: 'community', label: 'Community', icon: Swords },
  { id: 'operations', label: 'Operations', icon: Settings2 },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
] as const

type SectionId = (typeof SECTIONS)[number]['id']
const isSection = (v: string | null): v is SectionId => SECTIONS.some((s) => s.id === v)

export const AdminAnalyticsView = ({ dateRange }: { dateRange?: string }) => {
  const range = dateRange || 'all'
  const { data: stats, isPending: isLoading, isFetching, isPlaceholderData, error, refetch, dataUpdatedAt } = useAdminStats(range)
  const queryClient = useQueryClient()

  // Section lives in the URL (?section=revenue) so it survives refresh and can be shared.
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const urlSection = searchParams.get('section')
  const [section, setSection] = useState<SectionId>(isSection(urlSection) ? urlSection : 'overview')

  // Browser back/forward changes the URL without going through changeSection: follow it
  // (adjusting state during render, React's recommended alternative to a syncing effect).
  const [seenUrlSection, setSeenUrlSection] = useState(urlSection)
  if (urlSection !== seenUrlSection) {
    setSeenUrlSection(urlSection)
    if (isSection(urlSection)) setSection(urlSection)
  }

  const changeSection = (next: string) => {
    if (!isSection(next)) return
    setSection(next)
    const params = new URLSearchParams(searchParams.toString())
    params.set('section', next)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const [replyOpen, setReplyOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<any>(null)

  const refreshAll = () => {
    refetch()
    queryClient.invalidateQueries({ queryKey: ['admin-trends'] })
    queryClient.invalidateQueries({ queryKey: ['admin-coupons-preview'] })
    queryClient.invalidateQueries({ queryKey: ['admin-top-hunters'] })
    queryClient.invalidateQueries({ queryKey: ['admin-consent-stats'] })
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-8 text-center text-red-500 dark:bg-red-900/20">
        Access Denied or Server Error. You must be an admin to view this.
      </div>
    )
  }

  const common = { stats, range, loading: isLoading }

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Activity className="h-5 w-5 text-primary" /> Admin analytics
          </h2>
          <p className="text-sm text-muted-foreground">
            {rangeLabel(range)}
            {dataUpdatedAt > 0 && <> · updated {new Date(dataUpdatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={refreshAll}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
            title="Reload all admin analytics"
          >
            {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </button>
          <Link
            href="/dashboard/analytics/admin/view/top-apps"
            className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
          >
            <ArrowRight className="h-4 w-4" />
            View all analytics
          </Link>
          <NotifyUserModal />
        </div>
      </div>

      {/* Section navigation */}
      <Tabs value={section} onValueChange={changeSection} className="w-full">
        <div className="max-w-full overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <TabsList className="inline-flex h-auto w-max min-w-full flex-row justify-start gap-1 rounded-xl border bg-card p-1 sm:min-w-0">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="shrink-0 flex-row gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
              >
                <Icon className="h-4 w-4" />
                {label}
                {id === 'wallet' && <ApprovalsBadge />}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Dim (not blank) the page while a different range is loading in the background. */}
        <div className={isPlaceholderData ? 'pointer-events-none opacity-60 transition-opacity' : 'transition-opacity'}>
          {/* Inactive tabs are unmounted, so each section only fetches its own extra data when opened. */}
          <TabsContent value="overview" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            <OverviewTab {...common} />
          </TabsContent>
          <TabsContent value="revenue" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            <RevenueTab {...common} />
          </TabsContent>
          <TabsContent value="growth" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            <GrowthTab {...common} />
          </TabsContent>
          <TabsContent value="content" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            <ContentTab {...common} />
          </TabsContent>
          <TabsContent value="community" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            <CommunityTab {...common} />
          </TabsContent>
          <TabsContent value="operations" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            <OperationsTab
              {...common}
              onReply={(item) => {
                setSelectedContact(item)
                setReplyOpen(true)
              }}
            />
          </TabsContent>
          <TabsContent value="wallet" className="mt-5 min-w-0 outline-none animate-in fade-in-50 duration-300">
            <WalletTab />
          </TabsContent>
        </div>
      </Tabs>

      <NotifyUserModal
        isOpen={replyOpen}
        onClose={() => setReplyOpen(false)}
        defaultEmail={selectedContact?.email}
        onSent={() => refetch()}
        replyContext={
          selectedContact
            ? {
                id: selectedContact.id,
                name: selectedContact.userName,
                query: selectedContact.query,
                date: selectedContact.createdAt,
                category: selectedContact.category,
              }
            : undefined
        }
      />
    </div>
  )
}
