'use client'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useIsFetching, useQueryClient, type Query } from '@tanstack/react-query'
import { Activity, AlertTriangle, ArrowRight, Boxes, LayoutDashboard, Loader2, Radio, ReceiptText, RefreshCw, Settings2, Swords, TrendingUp, Users, Wallet } from 'lucide-react'
import { requestAdminStatsRefresh, tzAbbr, useAdminStats, useAnalyticsFilter, useUrlParams, windowParams, windowText } from '@/app/hooks/use-analytics'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { NotifyUserModal } from './NotifyUserModal'
import { AdminExport } from './admin/AdminExport'
import { DateRangeControl } from './admin/DateRangeControl'
import { CommunityTab } from './admin/tabs/CommunityTab'
import { ContentTab } from './admin/tabs/ContentTab'
import { GrowthTab } from './admin/tabs/GrowthTab'
import { OperationsTab } from './admin/tabs/OperationsTab'
import { OverviewTab } from './admin/tabs/OverviewTab'
import { RevenueTab } from './admin/tabs/RevenueTab'
import { TransactionsTab, TX_URL_KEYS } from './admin/tabs/TransactionsTab'
import { USERS_URL_KEYS } from './admin/users/usersTable'
import { UserDrawer } from './admin/users/UserDrawer'
import { LiveFeed } from './admin/live/LiveFeed'
import { ApprovalsBadge } from './wallet/approvalsWaiting'
import { WalletTab } from './wallet/WalletTab'

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live', label: 'Live', icon: Radio },
  { id: 'revenue', label: 'Revenue', icon: TrendingUp },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'growth', label: 'Users & growth', icon: Users },
  { id: 'content', label: 'Content', icon: Boxes },
  { id: 'community', label: 'Community', icon: Swords },
  { id: 'operations', label: 'Operations', icon: Settings2 },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
] as const

type SectionId = (typeof SECTIONS)[number]['id']
const isSection = (v: string | null): v is SectionId => SECTIONS.some((s) => s.id === v)

/** Every react-query key that belongs to the admin analytics page (refresh + spinner cover all of them). */
const isAdminAnalyticsQuery = (q: Query) => {
  const k = q.queryKey[0]
  return typeof k === 'string' && (k.startsWith('admin') || k === 'analytics-list' || k === 'wallet')
}

/** "14:05 IST" — the server's generation time shown in the selected timezone. */
const updatedLabel = (iso: string | number, tz: string) => {
  try {
    const t = new Intl.DateTimeFormat(undefined, { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
    return `${t} ${tzAbbr(tz, iso)}`
  } catch {
    return String(iso)
  }
}

export const AdminAnalyticsView = () => {
  const filter = useAnalyticsFilter()
  const { range, from, to, tz } = filter
  const { data: stats, isPending: isLoading, isPlaceholderData, error, dataUpdatedAt } = useAdminStats()
  const queryClient = useQueryClient()
  // Spinner covers every admin query (trends, coupons, consent, announcements, lists), not just the stats call.
  const fetchingCount = useIsFetching({ predicate: isAdminAnalyticsQuery })

  // Section lives in the URL (?section=revenue) so it survives refresh and can be shared.
  const { params: searchParams, setParams } = useUrlParams()
  const urlSection = searchParams?.get('section') ?? null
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
    // The transactions filters live in the URL too; leaving that section drops them.
    // The same goes for the all-users table and its drawer (user, utab, u*), which belong to Users & growth.
    setParams({
      section: next,
      ...(next === 'transactions' ? {} : Object.fromEntries(TX_URL_KEYS.map((k) => [k, null]))),
      ...(next === 'growth' ? {} : Object.fromEntries(USERS_URL_KEYS.map((k) => [k, null]))),
      // The user drawer can be opened from any section's leaderboards; it closes when the section changes.
      user: null,
      utab: null,
    })
  }

  // "View all analytics" / "Notify User" render into the portal tab row of the page that hosts this view
  // (opposite the Creator / Admin / System Health tabs); inline when there is no such slot.
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null | undefined>(undefined)
  useEffect(() => setActionsSlot(document.getElementById('admin-portal-actions')), [])

  const [replyOpen, setReplyOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<any>(null)

  const refreshAll = () => {
    requestAdminStatsRefresh() // the stats request (once) bypasses the server cache
    queryClient.invalidateQueries({ predicate: isAdminAnalyticsQuery })
  }

  // Everything below describes the window the server actually answered for.
  const windowLabel = windowText({ range, from, to, tz }, stats?.window)
  // Panels and cards say only the dates: the header above states the zone once.
  const panelLabel = windowText({ range, from, to, tz }, stats?.window, { zone: false })
  const query = useMemo(() => new URLSearchParams(windowParams({ range, from, to, tz })).toString(), [range, from, to, tz])

  // A failed stats request no longer replaces the whole page: the header (date picker, Refresh) stays so another
  // window can be picked or the request retried, and sections that do not read the stats (Live, Transactions,
  // Wallet) keep working. Stats-backed sections show the error instead of zeros.
  const statsFailed = Boolean(error) && !stats
  const errorStatus = (error as { response?: { status?: number } } | null)?.response?.status
  const statsErrorText =
    errorStatus === 401 || errorStatus === 403
      ? 'Access denied. You must be signed in as an admin to view these analytics.'
      : `Could not load admin analytics for this window${errorStatus ? ` (server error ${errorStatus})` : ''}. Try Refresh or pick another range.`
  const statsError = (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center text-sm text-destructive">
      <AlertTriangle className="h-5 w-5" />
      <p>{statsErrorText}</p>
      <button
        type="button"
        onClick={refreshAll}
        className="inline-flex h-8 items-center gap-2 rounded-lg border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
      >
        <RefreshCw className="h-3.5 w-3.5" /> Retry
      </button>
    </div>
  )

  const portalActions = (
    <>
      <Link
        href={`/dashboard/analytics/admin/view/top-apps?${query}`}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
      >
        <ArrowRight className="h-4 w-4" />
        View all analytics
      </Link>
      <NotifyUserModal />
    </>
  )

  const common = { stats, range, loading: isLoading, windowLabel: panelLabel, tz, query }
  const refreshing = fetchingCount > 0
  const generatedAt: string | number | null = stats?.generatedAt ?? (dataUpdatedAt > 0 ? dataUpdatedAt : null)

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Activity className="h-5 w-5 text-primary" /> Admin analytics
          </h2>
          <p className="truncate text-sm text-muted-foreground" title={windowLabel} suppressHydrationWarning>
            {windowLabel}
            {generatedAt && <> · updated {updatedLabel(generatedAt, tz)}</>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <DateRangeControl window={stats?.window} showWindow={false} />
          <button
            onClick={refreshAll}
            disabled={refreshing}
            className="inline-flex h-9 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
            title="Reload all admin analytics"
          >
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </button>
          {/* The Transactions section exports through its own button, which honours that table's filters. */}
          {section !== 'transactions' && <AdminExport range={range} from={from} to={to} tz={tz} section={section} />}
          {actionsSlot === null && portalActions}
        </div>
      </div>
      {actionsSlot ? createPortal(portalActions, actionsSlot) : null}
      {error && stats && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          The last reload failed; the figures below are from the previous successful load. Try Refresh again.
        </p>
      )}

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

        {/* Dim (not blank) the page while a different window is loading in the background. */}
        <div className={isPlaceholderData ? 'pointer-events-none opacity-60 transition-opacity' : 'transition-opacity'}>
          {/* Inactive tabs are unmounted, so each section only fetches its own extra data when opened. */}
          <TabsContent value="overview" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            {statsFailed ? statsError : <OverviewTab {...common} />}
          </TabsContent>
          <TabsContent value="live" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            <LiveFeed tz={tz} />
          </TabsContent>
          <TabsContent value="revenue" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            {statsFailed ? statsError : <RevenueTab {...common} />}
          </TabsContent>
          <TabsContent value="transactions" className="mt-5 min-w-0 outline-none animate-in fade-in-50 duration-300">
            <TransactionsTab {...common} />
          </TabsContent>
          <TabsContent value="growth" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            {statsFailed ? statsError : <GrowthTab {...common} />}
          </TabsContent>
          <TabsContent value="content" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            {statsFailed ? statsError : <ContentTab {...common} />}
          </TabsContent>
          <TabsContent value="community" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            {statsFailed ? statsError : <CommunityTab {...common} />}
          </TabsContent>
          <TabsContent value="operations" className="mt-5 outline-none animate-in fade-in-50 duration-300">
            {statsFailed ? (
              statsError
            ) : (
              <OperationsTab
                {...common}
                onReply={(item) => {
                  setSelectedContact(item)
                  setReplyOpen(true)
                }}
              />
            )}
          </TabsContent>
          <TabsContent value="wallet" className="mt-5 min-w-0 outline-none animate-in fade-in-50 duration-300">
            <WalletTab />
          </TabsContent>
        </div>
      </Tabs>

      {/* One drawer for the whole view: opened from the Users table and from every user leaderboard (?user=…). */}
      <UserDrawer />

      <NotifyUserModal
        isOpen={replyOpen}
        onClose={() => setReplyOpen(false)}
        defaultEmail={selectedContact?.email}
        onSent={() => queryClient.invalidateQueries({ queryKey: ['admin-stats'] })}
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
