import { Skeleton } from "@/components/ui/skeleton";
import {
  TopHeaderSkeleton,
  GettingStartedCardSkeleton,
  InventorySkeleton,
  EarningsCardsSkeleton,
  ListRowsSkeleton,
} from "@/components/ui/dashboard/skeletons";

/**
 * Route-level loading states for app/dashboard/** (the `loading.tsx` files).
 *
 * The dashboard layout keeps the sidebar on screen, so these only fill the content
 * column. Every dashboard route has its own loading.tsx, and there is deliberately
 * none at app/dashboard itself: a boundary there would cascade to every nested route
 * (and on entering the dashboard from elsewhere, prefetching stops at the first
 * boundary, so every route would flash that one shape). That is also why the
 * overview page lives in the (overview) route group. A generic shape followed by the
 * page's own, differently-shaped loading state reads as two loaders in a row, so
 * each route's skeleton is the page's own first paint: where a page
 * already had an inline loading state, that markup now lives here and the page
 * renders the same component (e.g. MyAssetsSkeletonBody), so the switch from the
 * route skeleton to the page is seamless. Only the header differs — the page's own
 * loading state shows its real TopHeader, the route skeleton TopHeaderSkeleton.
 *
 * No hooks here: used by server `loading.tsx` files and client pages alike.
 */

/** Loading state of /dashboard/ai-app/result (below its TopHeader). */
export function AiAppResultSkeletonBody() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-6 px-4">
      <div className="w-full max-w-2xl space-y-5 bg-white/[0.02] border border-white/10 p-6 rounded-2xl">
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-white/5 animate-pulse" />
          <div className="h-6 w-48 bg-white/5 rounded-lg animate-pulse" />
          <div className="h-4 w-64 bg-white/5 rounded-lg animate-pulse" />
        </div>
        <div className="h-28 w-full bg-white/5 rounded-xl animate-pulse" />
        <div className="h-16 w-full bg-white/5 rounded-xl animate-pulse" />
        <div className="flex gap-3">
          <div className="h-11 flex-1 bg-white/5 rounded-xl animate-pulse" />
          <div className="h-11 flex-1 bg-white/5 rounded-xl animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/** Loading state of /dashboard/blog/result (below its TopHeader). */
export function BlogResultSkeletonBody() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-6 px-4">
      <div className="w-full max-w-lg space-y-4 border p-4 rounded-xl">
        <div className="h-6 w-40 bg-gray-400 rounded-md animate-pulse" />
        <div className="h-4 w-3/4 bg-gray-400 rounded-md animate-pulse" />
        <div className="h-4 w-2/3 bg-gray-400 rounded-md animate-pulse" />
        <div className="h-32 w-full bg-gray-400 rounded-md animate-pulse" />
        <div className="flex gap-4 justify-center">
          <div className="h-10 w-28 bg-gray-400 rounded-lg animate-pulse" />
          <div className="h-10 w-28 bg-gray-400 rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/** Loading state of /dashboard/product/result (below its TopHeader). */
export function ProductResultSkeletonBody() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-6 px-4">
      <div className="w-full max-w-lg space-y-4 border border-border p-6 rounded-xl">
        <div className="h-7 w-48 mx-auto bg-foreground/10 rounded-md animate-pulse" />
        <div className="h-4 w-full bg-foreground/10 rounded-md animate-pulse" />
        <div className="h-4 w-5/6 mx-auto bg-foreground/10 rounded-md animate-pulse" />
        <div className="flex gap-4 justify-center pt-2">
          <div className="h-10 w-28 bg-foreground/10 rounded-lg animate-pulse" />
          <div className="h-10 w-28 bg-foreground/10 rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/** Loading state of /dashboard/bounty/result (below its TopHeader). */
export function BountyResultSkeletonBody() {
  return (
    <div className="flex items-center justify-center px-4 min-h-[calc(100vh-130px)]">
      <div className="w-full max-w-lg bg-card border border-border rounded-xl p-6 shadow-md text-center">
        <div className="h-12 w-12 rounded-full bg-muted-foreground/20 animate-pulse mx-auto mb-4" />

        <div className="h-7 w-64 max-w-full bg-muted-foreground/20 rounded-md animate-pulse mx-auto mb-3" />

        <div className="space-y-2 mb-5">
          <div className="h-4 w-11/12 bg-muted-foreground/20 rounded-md animate-pulse mx-auto" />
          <div className="h-4 w-2/3 bg-muted-foreground/20 rounded-md animate-pulse mx-auto" />
        </div>

        <div className="border border-border rounded-xl p-4 text-left space-y-4 mb-5">
          <div className="space-y-2">
            <div className="h-3.5 w-16 bg-muted-foreground/25 rounded animate-pulse" />
            <div className="h-3.5 w-full bg-muted-foreground/20 rounded animate-pulse" />
            <div className="h-3.5 w-full bg-muted-foreground/20 rounded animate-pulse" />
            <div className="h-3.5 w-4/5 bg-muted-foreground/20 rounded animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-24 bg-muted-foreground/25 rounded animate-pulse" />
            <div className="h-3.5 w-full bg-muted-foreground/20 rounded animate-pulse" />
            <div className="h-3.5 w-3/4 bg-muted-foreground/20 rounded animate-pulse" />
          </div>
        </div>

        <div className="flex gap-3 justify-center flex-wrap">
          <div className="h-9 w-24 bg-muted-foreground/20 rounded-xl animate-pulse" />
          <div className="h-9 w-28 bg-muted-foreground/20 rounded-xl animate-pulse" />
          <div className="h-9 w-32 bg-muted-foreground/20 rounded-xl animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/** Loading state of /dashboard/my-assets (below its TopHeader). */
export function MyAssetsSkeletonBody() {
  return (
    <div className="mx-auto px-4 pb-8">
      {/* Media type buttons + storage bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
        <div className="flex items-center gap-4 ml-auto">
          <Skeleton className="h-8 w-36 rounded-full" />
          <Skeleton className="h-8 w-36 rounded-full" />
        </div>
      </div>

      {/* Asset card grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="relative rounded-lg overflow-hidden shadow-md bg-gray-900"
          >
            <Skeleton className="w-full aspect-[4/3] rounded-lg" />
            <div className="px-2 py-2 space-y-2">
              <Skeleton className="h-2.5 w-3/4 rounded" />
              <Skeleton className="h-2.5 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Loading state of the AI app builder (CreateAiAppForm), below its TopHeader. */
export function CreateAiAppFormSkeleton() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden animate-pulse">
      {/* Progress line skeleton */}
      <div className="h-0.5 bg-secondary flex-shrink-0" />

      {/* Two-panel grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40 overflow-hidden">
        {/* Left — form fields */}
        <div className="px-6 pt-7 space-y-6 overflow-hidden">
          {/* Type pills */}
          <div className="space-y-2">
            <div className="h-3 w-20 rounded bg-secondary/60" />
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-9 flex-1 rounded-xl bg-secondary" />
              ))}
            </div>
          </div>
          {/* Model list placeholder */}
          <div className="space-y-2">
            <div className="h-3 w-32 rounded bg-secondary/50" />
            <div className="rounded-xl border border-border overflow-hidden">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3.5 px-4 py-3.5 border-b border-border/60 last:border-0"
                >
                  <div className="w-4 h-4 rounded-full border-2 border-border flex-shrink-0" />
                  <div className="w-8 h-8 rounded-lg bg-secondary flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-32 rounded bg-secondary" />
                    <div className="h-2.5 w-48 rounded bg-secondary/60" />
                  </div>
                  <div className="h-3.5 w-14 rounded bg-secondary/60 flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — test run panel skeleton */}
        <div className="hidden lg:flex flex-col overflow-hidden bg-[hsl(var(--secondary)_/_0.04)]">
          {/* Panel header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/60 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-secondary" />
              <div className="h-3 w-16 rounded bg-secondary" />
            </div>
          </div>
          {/* Empty state area */}
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
            <div className="w-12 h-12 rounded-2xl bg-secondary border border-border" />
            <div className="space-y-2 text-center">
              <div className="h-3.5 w-32 rounded bg-secondary mx-auto" />
              <div className="h-2.5 w-48 rounded bg-secondary/60 mx-auto" />
              <div className="h-2.5 w-40 rounded bg-secondary/60 mx-auto" />
            </div>
          </div>
          {/* Generate button skeleton */}
          <div className="px-4 py-3.5 border-t border-border/60 flex-shrink-0">
            <div className="h-10 w-full rounded-xl bg-secondary" />
          </div>
        </div>
      </div>

      {/* Action bar skeleton */}
      <div className="hidden lg:flex items-center justify-between gap-3 border-t border-border/60 px-6 py-3.5 flex-shrink-0">
        <div className="h-8 w-16 rounded-lg bg-secondary/40" />
        <div className="h-9 w-28 rounded-xl bg-secondary" />
      </div>
    </div>
  );
}

/** One AI-app card placeholder (also used for "loading more" on /dashboard/ai-app). */
export function AiAppCardSkeleton() {
  return (
    <div className="relative rounded-2xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-muted-foreground/20" />
      <div className="px-5 pt-5 pb-0">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="h-5 w-14 bg-muted rounded-full" />
            <div className="h-5 w-12 bg-muted rounded-full" />
            <div className="h-5 w-16 bg-muted rounded-full" />
          </div>
          <div className="h-3 w-10 bg-muted rounded flex-shrink-0" />
        </div>
        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl bg-muted flex-shrink-0" />
          <div className="flex-1 space-y-2.5 min-w-0">
            <div className="h-4 w-2/3 bg-muted rounded" />
            <div className="h-3 w-full bg-muted rounded" />
            <div className="h-3 w-4/5 bg-muted rounded" />
          </div>
        </div>
      </div>
      <div className="mx-5 h-px bg-border/60" />
      <div className="px-5 py-5 flex items-center justify-between gap-3">
        <div className="h-4 w-16 bg-muted rounded" />
        <div className="flex items-center gap-1.5">
          <div className="h-8 w-20 bg-muted rounded-lg" />
          <div className="h-8 w-16 bg-muted rounded-lg" />
        </div>
      </div>
    </div>
  )
}

/** Stats tiles + card grid shown while /dashboard/ai-app loads its apps. */
export function AiAppListSkeleton() {
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="rounded-2xl border border-border bg-secondary/40 p-4 animate-pulse">
            <div className="h-3 w-20 bg-muted rounded mb-3" />
            <div className="h-7 w-10 bg-muted rounded mb-2" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map(i => <AiAppCardSkeleton key={i} />)}
      </div>
    </>
  );
}

/** Placeholder for a toolbar row: a search field on the left, controls on the right. */
function ToolbarSkeleton({ buttons = 3 }: { buttons?: number }) {
  return (
    <div className="flex flex-col lg:flex-row gap-4 mb-6 lg:items-center justify-between">
      <Skeleton className="h-10 w-full lg:max-w-sm rounded-xl" />
      <div className="flex gap-2 flex-wrap">
        {Array.from({ length: buttons }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-24 rounded-xl" />
        ))}
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>
    </div>
  );
}

/** Four stat tiles (label, number, caption), as on /dashboard/bounty. */
function StatTilesSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-border bg-card/40 p-5 space-y-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-10" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

/** /dashboard — the page's streamed shell with the skeletons its sections use. */
export function DashboardHomeSkeleton() {
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <TopHeaderSkeleton />
      <div>
        <div>
          <div className="h-full px-4 py-2 md:px-6">
            <EarningsCardsSkeleton />
          </div>
        </div>
        <div className="mt-10">
          <div className="h-full px-4 py-2 md:px-6">
            <h3 className="text-base md:text-3xl font-bold text-[hsl(var(--card-foreground))]">
              Getting Started
            </h3>
            <div className="grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6 mt-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <GettingStartedCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
        <div className="py-4 px-4 md:px-6">
          <InventorySkeleton />
        </div>
      </div>
    </div>
  );
}

/** /dashboard/blogs and /dashboard/products: header, then the list rows. */
export function DashboardListRouteSkeleton() {
  return (
    <>
      <TopHeaderSkeleton />
      <div className="px-2 mb-4 pt-4">
        <ListRowsSkeleton rows={5} />
      </div>
    </>
  );
}

/** /dashboard/ai-app: header, toolbar, then the page's own list skeleton. */
export function AiAppsRouteSkeleton() {
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <TopHeaderSkeleton />
      <div className="px-4 md:px-6 py-6">
        <ToolbarSkeleton />
        <AiAppListSkeleton />
      </div>
    </div>
  );
}

/** /dashboard/bounty: header, title, stat tiles, toolbar, bounty rows. */
export function BountiesRouteSkeleton() {
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <TopHeaderSkeleton />
      <div className="px-4 md:px-6 pt-4 pb-8">
        <div className="mb-6 space-y-2">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <StatTilesSkeleton />
        <ToolbarSkeleton buttons={2} />
        <div className="space-y-4 mt-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 rounded-2xl border border-border bg-secondary/30 animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** A labelled form field placeholder. */
function FieldSkeleton({ tall = false }: { tall?: boolean }) {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-28" />
      <Skeleton className={tall ? "h-40 w-full rounded-xl" : "h-11 w-full rounded-full"} />
    </div>
  );
}

/** /dashboard/bounty/create: form on the left, preview card on the right, action bar. */
export function BountyCreateRouteSkeleton() {
  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden">
      <TopHeaderSkeleton />
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40">
        <div className="px-4 md:px-8 pt-6 space-y-6">
          <Skeleton className="h-3 w-20" />
          <FieldSkeleton />
          <FieldSkeleton tall />
          <FieldSkeleton />
        </div>
        <div className="hidden lg:block p-8">
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/** /dashboard/create/blog: step indicator, cancel/next row, form | preview columns
 *  (same card container as BlogMultiStepForm). */
export function BlogCreateRouteSkeleton() {
  return (
    <>
      <TopHeaderSkeleton />
      <div className="bg-dash-foreground md:m-6 rounded-lg py-2 mt-4">
        <div className="flex items-center justify-center gap-2 py-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              {i < 3 && <Skeleton className="h-0.5 w-10" />}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] py-2 px-4">
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
          <div className="space-y-6">
            <Skeleton className="h-10 w-full rounded-xl" />
            <FieldSkeleton />
            <FieldSkeleton tall />
          </div>
          <div className="hidden lg:block space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-80 w-4/5 mx-auto rounded-2xl" />
          </div>
        </div>
      </div>
    </>
  );
}

/** /dashboard/create/product step 1: progress bar, heading, category tiles. */
export function ProductCreateSkeletonBody() {
  return (
    <div className="w-full flex flex-col gap-8 pt-6 pb-16 px-4 md:px-8 mt-2 mx-auto max-w-4xl">
      <div className="flex items-center gap-2 mb-2 px-2">
        <Skeleton className="flex-1 h-2 rounded-full" />
        <Skeleton className="flex-1 h-2 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card/40 p-8">
            <Skeleton className="h-16 w-16 rounded-full" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-36" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** /dashboard/create/product: header + the step-1 layout. */
export function ProductCreateRouteSkeleton() {
  return (
    <div className="min-h-screen bg-dash">
      <TopHeaderSkeleton />
      <ProductCreateSkeletonBody />
    </div>
  );
}

/** /dashboard/create/ai-app: header + the builder's own loading state. */
export function CreateAiAppRouteSkeleton() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden min-h-[calc(100vh-64px)] lg:min-h-screen">
      <TopHeaderSkeleton />
      <CreateAiAppFormSkeleton />
    </div>
  );
}

/** /dashboard/my-assets: header + the page's own loading state. */
export function MyAssetsRouteSkeleton() {
  return (
    <>
      <TopHeaderSkeleton />
      <MyAssetsSkeletonBody />
    </>
  );
}

/** /dashboard/analytics: title row, stat tiles, chart + breakdown panels. */
export function AnalyticsRouteSkeleton() {
  return (
    <div className="h-full flex flex-col bg-background">
      <TopHeaderSkeleton />
      <div className="h-full px-4 py-4 md:px-6 md:py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-40 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card/40 p-5 space-y-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-6 w-12" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-[360px] w-full rounded-2xl lg:col-span-2" />
          <Skeleton className="h-[360px] w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/** /dashboard/analytics/view/* and admin reports: back link, filters, a table. */
export function AnalyticsDetailRouteSkeleton() {
  return (
    <div className="min-h-screen bg-muted/5 dark:bg-background">
      <TopHeaderSkeleton />
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        <div className="flex flex-row items-center justify-between gap-4 px-3 md:px-0">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-9 w-full sm:w-60 rounded-md" />
        </div>
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-border/60 px-4 py-3 last:border-0">
              <Skeleton className="h-10 w-10 rounded-md" />
              <Skeleton className="h-4 w-[200px]" />
              <Skeleton className="ml-auto h-4 w-16" />
              <Skeleton className="h-4 w-12" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** /dashboard/refer-and-earn: title, invite card with stat column, referrals list. */
export function ReferEarnRouteSkeleton() {
  return (
    <>
      <TopHeaderSkeleton />
      <div className="w-full h-full flex flex-col">
        <div className="flex-1 p-4 md:p-8 space-y-8 pb-32">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>
          <div className="h-px w-full bg-border" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Skeleton className="h-[420px] w-full rounded-2xl lg:col-span-2" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[110px] w-full rounded-2xl" />
              ))}
            </div>
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </>
  );
}

/** Result pages (after creating a product/blog/app/bounty): header + the page's own card. */
export function AiAppResultRouteSkeleton() {
  return (<><TopHeaderSkeleton /><AiAppResultSkeletonBody /></>);
}
export function BlogResultRouteSkeleton() {
  return (<><TopHeaderSkeleton /><BlogResultSkeletonBody /></>);
}
export function ProductResultRouteSkeleton() {
  return (<><TopHeaderSkeleton /><ProductResultSkeletonBody /></>);
}
export function BountyResultRouteSkeleton() {
  return (<div><TopHeaderSkeleton /><BountyResultSkeletonBody /></div>);
}
