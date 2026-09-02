/**
 * Route-level loading state for /dashboard.
 *
 * The page is an async server component whose first statement awaits
 * getServerSideUser() — a network round trip to the backend. Without this file
 * nothing at all painted until that resolved, so the whole dashboard sat blank
 * through the auth check AND the client chunks loading behind it.
 *
 * The shapes below mirror the real layout (header bar, referral banner, four
 * earnings cards, the Getting Started grid) so the swap to real content reads as
 * a fill-in rather than a jump.
 */
export default function DashboardLoading() {
  return (
    <div className="w-full max-w-full overflow-x-hidden" aria-hidden="true">
      {/* Header bar */}
      <div className="sticky top-0 z-40 m-3 md:m-4 md:top-4 flex flex-row items-center justify-between gap-2 rounded-xl p-2 px-3 sm:px-4 backdrop-blur-xl bg-muted-foreground/20 animate-pulse">
        <div className="h-4 w-28 rounded bg-muted-foreground/30" />
        <div className="h-8 w-24 rounded-full bg-muted-foreground/30" />
      </div>

      <div className="h-full px-4 py-2 md:px-6">
        {/* Referral banner */}
        <div className="w-full rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 animate-pulse">
          <div className="h-6 w-64 rounded bg-muted-foreground/25" />
          <div className="mt-4 space-y-2">
            <div className="h-3 w-80 max-w-full rounded bg-muted-foreground/15" />
            <div className="h-3 w-64 max-w-full rounded bg-muted-foreground/15" />
          </div>
          <div className="mt-5 h-10 w-40 rounded-full bg-[hsl(var(--primary))]/25" />
        </div>

        {/* Earnings cards */}
        <div className="mt-6 grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6">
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
      </div>

      {/* Getting Started */}
      <div className="mt-10">
        <div className="h-full px-4 py-2 md:px-6">
          <div className="h-8 w-52 rounded bg-muted-foreground/25 animate-pulse" />
          <div className="grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6 mt-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex h-full w-full flex-row items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border))] bg-dash-foreground p-4 shadow-lg animate-pulse"
              >
                <div className="w-full space-y-3">
                  <div className="h-5 w-2/3 rounded bg-[hsl(var(--muted-foreground))]/25" />
                  <div className="h-3 w-full rounded bg-[hsl(var(--muted-foreground))]/15" />
                  <div className="h-3 w-4/5 rounded bg-[hsl(var(--muted-foreground))]/15" />
                </div>
                <div className="h-12 w-12 shrink-0 rounded-full bg-[hsl(var(--primary))]/20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
