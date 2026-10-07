'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Cookie, ShieldCheck, ShieldX, SlidersHorizontal, ArrowRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useAnalyticsFilter, useWindowParams, windowText } from '@/app/hooks/use-analytics'

interface ConsentSummary {
  total: number
  acceptAll: number
  rejectAll: number
  custom: number
  analyticsOptIn: number
  marketingOptIn: number
}

interface ConsentTrendPoint {
  date: string
  accepted: number
  rejected: number
  custom: number
}

interface ConsentStatsCardProps {
  stats: { summary: ConsentSummary; trend: ConsentTrendPoint[] } | null
  isLoading: boolean
}

/** Admin-dashboard visibility into cookie-banner decisions — GET /api/analytics/consent/admin-stats. */
export function ConsentStatsCard({ stats, isLoading }: ConsentStatsCardProps) {
  const filter = useAnalyticsFilter()
  const w = useWindowParams()
  const windowQuery = new URLSearchParams(w as Record<string, string>).toString()
  if (isLoading) {
    return (
      <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm">
        <Skeleton className="h-5 w-40 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-16 rounded-lg" />
      </div>
    )
  }

  const summary = stats?.summary
  const total = summary?.total || 0
  const acceptRate = total ? Math.round(((summary?.acceptAll || 0) / total) * 100) : 0
  const rejectRate = total ? Math.round(((summary?.rejectAll || 0) / total) * 100) : 0
  const analyticsOptInRate = total ? Math.round(((summary?.analyticsOptIn || 0) / total) * 100) : 0
  const marketingOptInRate = total ? Math.round(((summary?.marketingOptIn || 0) / total) * 100) : 0

  const tiles = [
    { label: 'Accept All', value: summary?.acceptAll || 0, icon: ShieldCheck, color: 'bg-emerald-500/10 text-emerald-500' },
    { label: 'Reject All', value: summary?.rejectAll || 0, icon: ShieldX, color: 'bg-red-500/10 text-red-500' },
    { label: 'Custom', value: summary?.custom || 0, icon: SlidersHorizontal, color: 'bg-blue-500/10 text-blue-500' },
    { label: 'Total Decisions', value: total, icon: Cookie, color: 'bg-primary/10 text-primary' },
  ]

  const trend = stats?.trend || []
  const maxTrendVal = Math.max(...trend.map((t) => t.accepted + t.rejected + t.custom), 1)

  return (
    <div className="min-w-0 rounded-xl border bg-card p-3 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-1">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <Cookie className="w-4 h-4 text-primary" />
          Cookie Consent
        </h3>
        {total > 0 && (
          <span className="text-xs text-muted-foreground">
            {acceptRate}% accept · {rejectRate}% reject
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 mb-4">
        <p className="min-w-0 text-xs text-muted-foreground">Visitor decisions on the cookie banner, {windowText(filter, undefined, { zone: false })}.</p>
        <Link
          href={`/dashboard/analytics/admin/view/cookie-consents?${windowQuery}`}
          className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center gap-1 whitespace-nowrap"
        >
          See Full List <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {tiles.map((t, i) => (
          <motion.div
            key={t.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-lg border bg-card/50 p-3"
          >
            <div className={`inline-flex p-1.5 rounded-full ${t.color} mb-1.5`}>
              <t.icon className="w-3.5 h-3.5" />
            </div>
            <div className="text-lg font-bold">{t.value.toLocaleString()}</div>
            <div className="text-[11px] text-muted-foreground">{t.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="space-y-3 mb-5">
        {[
          { label: 'Analytics opt-in', rate: analyticsOptInRate, color: 'bg-blue-500' },
          { label: 'Marketing opt-in', rate: marketingOptInRate, color: 'bg-purple-500' },
        ].map((row) => (
          <div key={row.label}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-semibold">{row.rate}%</span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary/20">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${row.rate}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`h-full rounded-full ${row.color}`}
              />
            </div>
          </div>
        ))}
      </div>

      {trend.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2">Last {trend.length} days</p>
          <div className="flex items-end gap-1 h-16">
            {trend.map((t) => {
              const dayTotal = t.accepted + t.rejected + t.custom
              const heightPct = Math.max((dayTotal / maxTrendVal) * 100, dayTotal > 0 ? 8 : 2)
              return (
                <div
                  key={t.date}
                  className="flex-1 flex flex-col justify-end h-full"
                  title={`${t.date}: ${dayTotal} decisions`}
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ duration: 0.5 }}
                    className="w-full rounded-t-sm bg-primary/40 hover:bg-primary/60 transition-colors"
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {total === 0 && (
        <div className="text-center text-sm text-muted-foreground py-4">No consent decisions recorded yet.</div>
      )}
    </div>
  )
}
