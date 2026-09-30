/**
 * Shared dashboard skeleton primitives.
 *
 * Each one is a shape-for-shape replica of the real section it stands in for, so
 * swapping in the loaded content is a fill-in rather than a jump.
 *
 * Consumed by the components themselves and by the route-level skeletons in
 * ./routeSkeletons.tsx.
 *
 * Earlier attempts at dashboard loading.tsx files caused visible bugs: a single
 * app/dashboard/loading.tsx cascaded to every nested route (Next.js applies a segment's
 * loading.tsx to every child segment without one), and generic per-route shapes were
 * followed by each page's own, differently-shaped loading state — two loaders in a row.
 * Now every dashboard route has its own loading.tsx whose skeleton IS that page's first
 * paint (see ./routeSkeletons.tsx), so there is one continuous loading state.
 */

export function TopHeaderSkeleton() {
  return (
    <div className="sticky top-[var(--rp-announcement-h,0px)] z-40 m-3 md:m-4 md:top-[calc(1rem+var(--rp-announcement-h,0px))] flex flex-row items-center justify-between gap-2 rounded-xl p-2 px-3 sm:px-4 backdrop-blur-xl bg-muted-foreground/20 animate-pulse">
      <div className="h-4 w-28 rounded bg-muted-foreground/30" />
      <div className="h-8 w-24 rounded-full bg-muted-foreground/30" />
    </div>
  );
}

export function GettingStartedCardSkeleton() {
  return (
    <div className="flex h-full w-full flex-row items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border))] bg-dash-foreground p-4 shadow-lg animate-pulse">
      <div className="w-full space-y-3">
        <div className="h-5 w-2/3 rounded bg-[hsl(var(--muted-foreground))]/25" />
        <div className="h-3 w-full rounded bg-[hsl(var(--muted-foreground))]/15" />
        <div className="h-3 w-4/5 rounded bg-[hsl(var(--muted-foreground))]/15" />
      </div>
      <div className="h-12 w-12 shrink-0 rounded-full bg-[hsl(var(--primary))]/20" />
    </div>
  );
}

export function InventorySkeleton() {
  return (
    <div className="grid w-full grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="flex h-[110px] flex-col items-center justify-center gap-2 rounded-xl border bg-card p-4 text-center animate-pulse"
        >
          <div className="h-9 w-9 rounded-full bg-primary/10" />
          <div className="flex w-full flex-col items-center space-y-1">
            <div className="h-7 w-12 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** The four earnings tiles. Labels are static text, so they render for real even
 *  while the figures are still loading — only the numbers pulse. */
export function EarningsCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6">
      {["Balance", "Last 7 Days", "Last 28 Days", "Total Earnings"].map((title) => (
        <div
          key={title}
          className="rounded-lg p-4 bg-[hsl(var(--card))] w-full relative border border-[hsl(var(--border))]"
        >
          <div className="flex items-center space-x-1">
            <span className="text-[hsl(var(--muted-foreground))] font-medium">
              {title}
            </span>
          </div>
          <div className="flex items-center mt-2 gap-1">
            <div className="h-9 w-9 rounded-full bg-muted-foreground/20 animate-pulse" />
            <div className="h-7 w-16 bg-muted-foreground/20 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Generic table/list rows — used by the listing routes (products, blogs). */
export function ListRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="w-full space-y-3 px-4 md:px-6">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex w-full items-center gap-4 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 animate-pulse"
        >
          <div className="h-16 w-16 shrink-0 rounded-lg bg-muted-foreground/20" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-muted-foreground/25" />
            <div className="h-3 w-2/3 rounded bg-muted-foreground/15" />
          </div>
          <div className="hidden h-8 w-24 rounded-full bg-muted-foreground/20 sm:block" />
        </div>
      ))}
    </div>
  );
}
