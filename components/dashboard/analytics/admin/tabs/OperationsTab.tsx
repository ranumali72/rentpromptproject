'use client'
import { MessageSquare } from 'lucide-react'
import { useAdminConsentStats } from '@/app/hooks/use-analytics'
import { SearchAnalyticsTable } from '../../SearchAnalyticsTable'
import { AnnouncementStatsCard } from '../../announcements/AnnouncementStatsCard'
import { ConsentStatsCard } from '../../ConsentStatsCard'
import { EmptyState, Panel } from '../ui'

export function OperationsTab({
  stats,
  range,
  loading,
  onReply,
}: {
  stats: any
  range: string
  loading: boolean
  onReply: (item: any) => void
}) {
  const consent = useAdminConsentStats(range)
  const queries: any[] = stats?.overview?.recentQueries ?? []

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Recent inquiries"
          description="Latest messages from the Contact Us form"
          icon={MessageSquare}
          iconClass="text-blue-500"
          action={{ href: '/dashboard/analytics/admin/view/contact-queries' }}
          bodyClassName="p-0"
        >
          {loading ? (
            <div className="h-48 animate-pulse bg-muted/40" />
          ) : queries.length === 0 ? (
            <EmptyState text="No recent inquiries found." />
          ) : (
            <div className="divide-y">
              {queries.map((item) => (
                <div key={item.id} className="p-4 transition-colors hover:bg-muted/40">
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold">{item.userName}</span>
                      {item.status === 'replied' ? (
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Replied</span>
                      ) : (
                        <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">Open</span>
                      )}
                      <span className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                    <button onClick={() => onReply(item)} className="shrink-0 rounded bg-primary/10 px-2 py-1 text-xs text-primary transition-colors hover:bg-primary/20">
                      Reply
                    </button>
                  </div>
                  <p className="mb-1 line-clamp-2 text-xs text-muted-foreground" title={item.query}>
                    {item.query}
                  </p>
                  <div className="truncate text-[10px] text-muted-foreground/70">{item.email}</div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <SearchAnalyticsTable dateRange={range || '30d'} isWidget={true} />
      </div>

      <AnnouncementStatsCard dateRange={range} />
      <ConsentStatsCard stats={consent.data ?? null} isLoading={consent.isPending} dateRange={range} />
    </div>
  )
}
