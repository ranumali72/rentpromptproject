import { cn } from "@/lib/utils";

/**
 * Server-rendered placeholder for the marketplace grid.
 *
 * The grid itself (`components/ui/rentplace.tsx`) is loaded with `ssr: false`, so none
 * of it exists in the initial HTML. Everything else the page renders on the server is
 * `sr-only` — the h1, the intro copy and the CrawlableLinks nav — which meant the
 * document had NO visible height until the client chunk mounted, and the footer painted
 * directly under the header for about a second before being pushed down.
 *
 * next/dynamic renders a `loading` component on the server even when `ssr` is false, so
 * this reserves a realistic block of height from the first paint. It mirrors the real
 * above-the-fold layout (hero, tabs, toolbar, card grid) so the swap to real content
 * reads as a fill-in rather than a jump.
 *
 * Styling note: this deliberately uses `bg-card/30` + `border-border/50` rather than the
 * `Skeleton` primitive. `Skeleton` paints `bg-muted`, which on this dark theme is almost
 * indistinguishable from the page background — the reserved space rendered as an empty
 * box. This is the same placeholder treatment RentReel and ProductReel already use.
 */
function Bar({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md border border-border/40 bg-card/40",
        className
      )}
      style={style}
    />
  );
}

export default function MarketplaceSkeleton() {
  return (
    <div className="mt-20 min-h-screen w-full" aria-hidden="true">
      {/* Hero banner */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 rounded-3xl border border-border/50 bg-card/20 px-6 py-10 sm:py-14">
          <Bar className="h-3 w-28 rounded-full" />
          <Bar className="h-9 w-[min(560px,90%)]" />
          <Bar className="h-9 w-[min(420px,70%)]" />
          <Bar className="h-4 w-[min(640px,95%)]" />
          <Bar className="mt-2 h-9 w-32 rounded-full" />
        </div>
      </div>

      {/* Tab row */}
      <div className="mx-auto mt-8 flex max-w-7xl gap-2 overflow-hidden px-4 sm:px-6 lg:px-8">
        {[72, 88, 84, 76, 92, 80].map((w, i) => (
          <Bar key={i} className="h-8 shrink-0 rounded-full" style={{ width: w }} />
        ))}
      </div>

      {/* Filter / sort toolbar */}
      <div className="mx-auto mt-5 flex max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Bar className="h-8 w-28 rounded-full" />
        <Bar className="h-8 w-20 rounded-full" />
        <Bar className="ml-auto h-8 w-24 rounded-full" />
      </div>

      {/* Card grid — one screenful, so the footer starts below the fold */}
      <div className="mx-auto mt-6 grid max-w-7xl grid-cols-1 gap-x-3 gap-y-5 px-4 sm:grid-cols-2 sm:px-6 md:grid-cols-3 lg:px-8 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex w-full flex-col gap-3">
            <Bar className="h-[220px] w-full rounded-xl" />
            <Bar className="h-4 w-4/5" />
            <Bar className="h-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
