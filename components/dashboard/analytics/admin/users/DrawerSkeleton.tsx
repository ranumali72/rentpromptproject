import { Skeleton } from '@/components/ui/skeleton'

/** Placeholder with the drawer's real layout (header, KPIs, tabs, first cards) so nothing jumps when data lands. */
export function DrawerSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col" aria-busy="true" aria-label="Loading user">
      <div className="space-y-4 border-b px-4 pb-4 pt-5 sm:px-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-9 w-full max-w-md rounded-lg" />
      </div>
      <div className="space-y-4 px-4 py-4 sm:px-6">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    </div>
  )
}
