'use client'
import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { apiErrorMessage } from '../../models/useAdminModels'
import { ErrorState } from '../../tableParts'

/** Label over a figure; the drawer's compact stand-in for the page-level KPI card. */
export function MiniStat({ label, value, title }: { label: string; value: ReactNode; title?: string }) {
  return (
    <div className="min-w-0 rounded-lg border bg-background px-3 py-2" title={title}>
      <dt className="truncate text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate text-base font-semibold tabular-nums" suppressHydrationWarning>
        {value}
      </dd>
    </div>
  )
}

export function TabSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-52 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  )
}

/** Loading, error (with retry) and ready states of a tab's query in one place. */
export function QueryBoundary<T>({
  query,
  children,
}: {
  query: { data: T | undefined; error: unknown; isPending: boolean; refetch: () => unknown }
  children: (data: T) => ReactNode
}) {
  if (query.data !== undefined) return <>{children(query.data)}</>
  if (query.isPending) return <TabSkeleton />
  return <ErrorState message={apiErrorMessage(query.error)} onRetry={() => query.refetch()} />
}

/** Section title inside a tab (small, quiet; the cards below carry the detail). */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{children}</h4>
}
