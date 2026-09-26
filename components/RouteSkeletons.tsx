import { cn } from "@/lib/utils";

/**
 * Route-level loading placeholders (used by `loading.tsx` files).
 *
 * Without a `loading.tsx`, a click on a server-rendered page keeps the old page on screen
 * — only the top progress bar moves — until the new page's data has loaded. With one,
 * Next.js swaps in the skeleton immediately (and can prefetch it), then streams the real
 * page in. Styling matches MarketplaceSkeleton: `bg-card/40` bars, because the `Skeleton`
 * primitive's `bg-muted` is nearly invisible on this dark theme.
 */
function Bar({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-md border border-border/40 bg-card/40", className)}
    />
  );
}

function CardGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn("flex flex-col gap-2", i >= 4 && "hidden sm:flex")}>
          <Bar className="aspect-[4/3] w-full rounded-2xl" />
          <Bar className="h-4 w-4/5" />
          <Bar className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Fallback for any main-app page without a more specific skeleton. */
export function PageSkeleton() {
  return (
    <div className="mt-20 min-h-screen w-full px-4 sm:px-6 lg:px-8" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 pt-6">
        <Bar className="h-9 w-[min(480px,85%)]" />
        <Bar className="h-4 w-[min(640px,95%)]" />
        <Bar className="h-4 w-[min(520px,80%)]" />
        <div className="mt-6">
          <CardGrid />
        </div>
      </div>
    </div>
  );
}

/** Listing pages: heading, filter chips, card grid (blog, bounties, AI apps, community). */
export function ListPageSkeleton() {
  return (
    <div className="mt-20 min-h-screen w-full px-4 sm:px-6 lg:px-8" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 pt-6">
        <Bar className="h-3 w-24 rounded-full" />
        <Bar className="h-10 w-[min(520px,90%)]" />
        <Bar className="h-4 w-[min(600px,95%)]" />
        <div className="mt-4 flex gap-2 overflow-hidden">
          {[72, 88, 84, 76, 92, 80].map((w, i) => (
            <div key={i} style={{ width: w }} className="shrink-0">
              <Bar className="h-8 w-full rounded-full" />
            </div>
          ))}
        </div>
        <div className="mt-4">
          <CardGrid />
        </div>
      </div>
    </div>
  );
}

/** Blog article: cover, title, meta row, paragraphs, and a table-of-contents column. */
export function ArticleSkeleton() {
  return (
    <div className="mt-20 w-full px-3 md:px-10" aria-hidden="true">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-8 pt-10 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-5 md:pl-12 lg:flex-1">
          <Bar className="h-10 w-11/12" />
          <Bar className="h-10 w-2/3" />
          <div className="flex items-center gap-3">
            <Bar className="h-9 w-9 rounded-full" />
            <Bar className="h-4 w-40" />
            <Bar className="h-4 w-24" />
          </div>
          <Bar className="aspect-video w-full rounded-2xl" />
          {[100, 96, 92, 98, 70, 94, 88, 60].map((w, i) => (
            <div key={i} style={{ width: `${w}%` }}>
              <Bar className="h-4 w-full" />
            </div>
          ))}
        </div>
        <div className="hidden w-72 shrink-0 flex-col gap-3 lg:flex">
          <Bar className="h-5 w-32" />
          {[80, 64, 72, 56, 68].map((w, i) => (
            <div key={i} style={{ width: `${w}%` }}>
              <Bar className="h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Bounty detail: main brief on the left, reward/status card on the right. */
export function BountyDetailSkeleton() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-4 pt-20 sm:px-6" aria-hidden="true">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Bar className="h-3 w-28 rounded-full" />
          <Bar className="h-10 w-11/12" />
          <div className="flex gap-2">
            <Bar className="h-7 w-20 rounded-full" />
            <Bar className="h-7 w-24 rounded-full" />
            <Bar className="h-7 w-16 rounded-full" />
          </div>
          <Bar className="mt-2 h-56 w-full rounded-2xl" />
          {[100, 94, 88, 97, 62].map((w, i) => (
            <div key={i} style={{ width: `${w}%` }}>
              <Bar className="h-4 w-full" />
            </div>
          ))}
        </div>
        <aside className="flex w-full flex-col gap-3 lg:w-[360px]">
          <Bar className="h-40 w-full rounded-2xl" />
          <Bar className="h-12 w-full rounded-xl" />
          <Bar className="h-28 w-full rounded-2xl" />
        </aside>
      </div>
    </div>
  );
}

/** Academy course / workshop detail: full-width hero, then content with a side card. */
export function CourseDetailSkeleton() {
  return (
    <div className="min-h-screen w-full" aria-hidden="true">
      <div className="w-full border-b border-border/40 bg-card/20 px-4 pb-12 pt-28 sm:px-6">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
          <Bar className="h-3 w-32 rounded-full" />
          <Bar className="h-12 w-[min(720px,95%)]" />
          <Bar className="h-4 w-[min(640px,90%)]" />
          <div className="mt-2 flex gap-3">
            <Bar className="h-11 w-40 rounded-full" />
            <Bar className="h-11 w-32 rounded-full" />
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-10 sm:px-6 xl:flex-row">
        <div className="flex flex-1 flex-col gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Bar key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
        <Bar className="h-80 w-full rounded-2xl xl:w-[380px]" />
      </div>
    </div>
  );
}

/**
 * Homepage ("/"): the explore cards row, the banner and the counter — the three
 * sections above the fold — with the page's own wrapper spacing. Used by
 * app/(home)/loading.tsx; the homepage sits in the (home) route group so this
 * boundary covers "/" only and never the rest of the app.
 */
export function HomeSkeleton() {
  return (
    <div className="mt-3 md:mt-5 mb-[38px] md:mb-14 w-full space-y-4" aria-hidden="true">
      <div className="relative space-y-4">
        <section className="pt-12 sm:pt-14 md:pt-10 pb-0">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex gap-2.5 overflow-hidden sm:gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex w-[85vw] max-w-[340px] flex-none flex-col sm:w-[420px] sm:max-w-none"
                >
                  <Bar className="aspect-[16/10] w-full rounded-lg" />
                  <div className="space-y-2 p-4">
                    <Bar className="h-4 w-2/5" />
                    <Bar className="h-3 w-full" />
                    <Bar className="h-3 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="pt-0 pb-8 sm:pb-12">
          <div className="mx-auto max-w-7xl px-6">
            <Bar className="h-[260px] w-full rounded-3xl sm:h-[300px] md:h-[320px]" />
          </div>
        </section>
        <div className="my-[38px] md:my-14">
          <Bar className="mx-auto h-[120px] w-[min(900px,90%)] sm:h-[160px]" />
        </div>
      </div>
    </div>
  );
}

/** /events: the full-width image slider, then the "Upcoming Events" card grid. */
export function EventsSkeleton() {
  return (
    <div aria-hidden="true">
      <Bar className="h-[80vh] w-full rounded-none border-0 lg:-mt-[2.8rem]" />
      <div className="mx-auto w-11/12 py-12">
        <Bar className="h-10 w-72" />
        <div className="grid grid-cols-1 gap-4 py-12 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Bar key={i} className="h-72 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** /space: the "New Space" dialog, centered (the page is that form in a modal). */
export function SpaceSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1350px] px-4 sm:px-6 lg:px-8" aria-hidden="true">
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex w-full max-w-lg flex-col gap-4 rounded-2xl border border-border/40 bg-card/20 p-6">
          <Bar className="h-6 w-32" />
          <Bar className="h-4 w-56" />
          <Bar className="mt-2 h-4 w-16" />
          <Bar className="h-11 w-full rounded-full" />
          <Bar className="h-4 w-28" />
          <Bar className="h-11 w-full rounded-full" />
          <div className="mt-4 flex justify-end gap-2">
            <Bar className="h-10 w-20 rounded-full" />
            <Bar className="h-10 w-24 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
