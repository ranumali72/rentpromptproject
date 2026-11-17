import { cn } from "@/lib/utils";

/**
 * Route-level loading placeholders (used by `loading.tsx` files).
 *
 * Without a `loading.tsx`, a click on a server-rendered page keeps the old page on screen
 * — only the top progress bar moves — until the new page's data has loaded. With one,
 * Next.js swaps in the skeleton immediately (and can prefetch it), then streams the real
 * page in. Bars use the shared `.skeleton` style (globals.css): a visible fill with a
 * light sweep, the same as every other placeholder in the app.
 */
function Bar({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={cn("skeleton rounded-md", className)}
      style={style}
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

/**
 * Last-resort fallback for a main-app page that has no skeleton of its own. Deliberately
 * content-neutral — a heading and a couple of content blocks, not a product-card grid —
 * because it can show in front of any page (it used to make a payment confirmation look
 * like a marketplace). Every page type should have its own loading.tsx; this is the net.
 */
export function PageSkeleton() {
  return (
    <div className="mt-20 min-h-screen w-full px-4 sm:px-6 lg:px-8" aria-hidden="true">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 pt-6">
        <Bar className="h-9 w-[min(420px,80%)]" />
        <Bar className="h-4 w-[min(600px,95%)]" />
        <Bar className="mt-6 h-56 w-full rounded-2xl" />
        <Bar className="h-32 w-full rounded-2xl" />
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
    // Mirrors the detail page: breadcrumb, then content column + 330/360px action panel.
    <div className="mx-auto min-h-screen w-full max-w-[1350px] px-4 pb-4 pt-20 sm:px-6 md:pt-24 lg:px-8" aria-hidden="true">
      <Bar className="mb-5 h-3 w-48 rounded-full" />
      <div className="flex flex-col gap-8 lg:flex-row xl:gap-12">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex gap-2">
            <Bar className="h-6 w-16 rounded-full" />
            <Bar className="h-6 w-24 rounded-full" />
          </div>
          <Bar className="h-9 w-11/12" />
          <Bar className="h-9 w-2/3" />
          <div className="flex items-center gap-2.5">
            <Bar className="h-7 w-7 rounded-full" />
            <Bar className="h-4 w-48" />
          </div>
          <Bar className="mt-2 h-16 w-full rounded-none" />
          <Bar className="mt-4 h-10 w-56" />
          {[100, 94, 88, 97, 62, 90, 76].map((w, i) => (
            <div key={i} style={{ width: `${w}%` }}>
              <Bar className="h-4 w-full" />
            </div>
          ))}
        </div>
        <aside className="w-full lg:w-[330px] xl:w-[360px]">
          <Bar className="h-[22rem] w-full rounded-2xl" />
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

/* ── Page-type skeletons ──────────────────────────────────────────────────────────────
 * One per kind of page, each mirroring that page's real layout, so the placeholder
 * reads as "this page is loading" rather than a generic card grid. */

/** A label on the left, a value on the right (order details, summaries). */
function DetailRow({ label = "w-24", value = "w-32" }: { label?: string; value?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Bar className={cn("h-4", label)} />
      <Bar className={cn("h-4", value)} />
    </div>
  );
}

/** A form field: label above an input. */
function Field({ tall = false }: { tall?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <Bar className="h-3.5 w-28" />
      <Bar className={cn("w-full rounded-lg", tall ? "h-28" : "h-11")} />
    </div>
  );
}

/** Payment result and thank-you pages: status icon, title, order details card, actions. */
export function StatusPageSkeleton() {
  return (
    <div className="min-h-screen px-3 pb-8 pt-20 sm:px-6 sm:pt-24" aria-hidden="true">
      <div className="mx-auto flex max-w-2xl flex-col items-center">
        <Bar className="h-14 w-14 rounded-full sm:h-16 sm:w-16" />
        <Bar className="mt-4 h-5 w-24 rounded-full" />
        <Bar className="mt-3 h-7 w-[min(360px,85%)]" />
        <Bar className="mt-3 h-4 w-[min(460px,95%)]" />
        <div className="mt-6 w-full rounded-xl border border-border/40 p-4 sm:p-6">
          <Bar className="h-5 w-40" />
          <div className="mt-4 flex flex-col gap-3">
            <Bar className="h-11 w-full rounded-lg" />
            <DetailRow />
            <DetailRow label="w-20" value="w-40" />
            <DetailRow label="w-28" value="w-24" />
            <Bar className="mt-2 h-14 w-full rounded-lg" />
          </div>
        </div>
        <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:gap-3">
          <Bar className="h-10 w-full rounded-md sm:w-40" />
          <Bar className="h-10 w-full rounded-md sm:w-40" />
        </div>
      </div>
    </div>
  );
}

/** Checkout: a single order-summary card with the pay button. */
export function CheckoutSkeleton() {
  return (
    <div className="flex min-h-screen items-start justify-center px-4 pt-24 sm:pt-32" aria-hidden="true">
      <div className="w-full max-w-md rounded-2xl border border-border/40 p-6">
        <Bar className="mx-auto h-6 w-40" />
        <Bar className="mt-6 h-4 w-32" />
        <div className="mt-4 flex flex-col gap-3">
          <DetailRow label="w-28" value="w-36" />
          <DetailRow label="w-20" value="w-16" />
        </div>
        <div className="my-5 border-t border-border/40" />
        <DetailRow label="w-28" value="w-20" />
        <Bar className="mt-6 h-11 w-full rounded-lg" />
        <Bar className="mx-auto mt-4 h-3 w-56" />
      </div>
    </div>
  );
}

/** Sign-in / sign-up / password pages: form panel on the left, showcase grid on the right. */
export function AuthSkeleton() {
  return (
    // Mirrors AuthSplitShell: same 1fr / 2fr grid, same left column width, and a
    // single rounded showcase panel (not a card grid) on the right.
    <div className="grid min-h-screen w-full lg:grid-cols-[minmax(360px,1fr)_minmax(0,2fr)]" aria-hidden="true">
      <div className="flex min-h-screen flex-col justify-center px-6 py-8 sm:px-10 lg:px-14">
        <div className="mx-auto flex w-full max-w-[370px] flex-col items-center gap-3">
          <Bar className="h-10 w-10 rounded-xl" />
          <Bar className="mt-2 h-7 w-44" />
          <Bar className="h-4 w-64 max-w-full" />
          <Bar className="mt-5 h-11 w-full rounded-lg" />
          <Bar className="h-11 w-full rounded-lg" />
          <Bar className="my-2 h-3 w-10" />
          <Bar className="h-11 w-full rounded-lg" />
          <Bar className="mt-4 h-4 w-48" />
        </div>
      </div>
      <div className="hidden min-h-screen p-3 lg:block">
        <div className="skeleton relative h-full overflow-hidden rounded-2xl">
          {/* Bottom caption block: badge, title, subtitle, 4 slide progress bars */}
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <Bar className="mb-3 h-6 w-28 rounded-full bg-white/10" />
            <Bar className="h-9 w-64 bg-white/10" />
            <Bar className="mt-3 h-4 w-96 max-w-full bg-white/10" />
            <div className="mt-6 flex items-center gap-1.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-1 flex-col gap-1.5">
                  <Bar className="h-[3px] w-full rounded-full bg-white/10" />
                  <Bar className="h-2.5 w-14 bg-white/10" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Policy, terms and documentation pages: heading and paragraphs (optionally a table). */
export function DocSkeleton({ withTable = false }: { withTable?: boolean }) {
  const paragraph = (widths: number[]) =>
    widths.map((w, i) => (
      <div key={i} style={{ width: `${w}%` }}>
        <Bar className="h-4 w-full" />
      </div>
    ));
  return (
    <div className="min-h-screen w-full px-4 pt-24 sm:px-6 lg:px-8" aria-hidden="true">
      <div className="mx-auto flex max-w-4xl flex-col gap-3">
        <Bar className="h-9 w-[min(380px,80%)]" />
        {paragraph([100, 97, 92, 60])}
        {[0, 1, 2].map((section) => (
          <div key={section} className="mt-6 flex flex-col gap-3">
            <Bar className="h-6 w-[min(260px,70%)]" />
            {paragraph([98, 94, 99, 72])}
            {withTable && section === 1 && <Bar className="mt-2 h-56 w-full rounded-xl" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Pricing: hero, referral card, plan cards with feature lists. */
export function PricingSkeleton() {
  return (
    <div className="min-h-screen w-full px-4 pt-24 sm:px-6" aria-hidden="true">
      <div className="mx-auto flex max-w-6xl flex-col items-center">
        <Bar className="h-10 w-[min(420px,85%)]" />
        <Bar className="mt-3 h-4 w-40" />
        <Bar className="mt-8 h-24 w-full max-w-md rounded-xl" />
        <Bar className="mt-12 h-9 w-[min(340px,80%)]" />
        <div className="mt-8 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-3 rounded-2xl border border-border/40 p-5">
              <Bar className="h-5 w-16 rounded-full" />
              <Bar className="h-8 w-24" />
              <Bar className="h-7 w-28" />
              <Bar className="h-3 w-20" />
              <div className="mt-3 flex w-full flex-col gap-2.5">
                {[90, 75, 85, 70, 80].map((w, j) => (
                  <div key={j} style={{ width: `${w}%` }}>
                    <Bar className="h-3.5 w-full" />
                  </div>
                ))}
              </div>
              <Bar className="mt-3 h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Contact: hero, channel buttons, "what to expect" card beside the form. */
export function ContactSkeleton() {
  return (
    <div className="min-h-screen w-full px-4 pt-24 sm:px-6" aria-hidden="true">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <Bar className="h-3 w-20 rounded-full" />
        <Bar className="mt-3 h-10 w-[min(360px,85%)]" />
        <Bar className="mt-3 h-4 w-[min(520px,95%)]" />
        <div className="mt-8 grid w-full grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bar key={i} className="h-12 w-full rounded-full" />
          ))}
        </div>
        <div className="mt-10 grid w-full grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-2xl border border-border/40 p-6">
            <Bar className="h-7 w-40" />
            <Bar className="h-4 w-56" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Bar className="h-9 w-9 shrink-0 rounded-lg" />
                <div className="flex flex-1 flex-col gap-2">
                  <Bar className="h-4 w-32" />
                  <Bar className="h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border border-border/40 p-6">
            <Bar className="h-7 w-36" />
            <div className="grid grid-cols-2 gap-4">
              <Field />
              <Field />
            </div>
            <Field />
            <Field tall />
            <Bar className="h-11 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Notifications: header with an action, then a list of rows. */
export function NotificationsSkeleton() {
  return (
    <div className="min-h-screen" aria-hidden="true">
      <div className="mx-auto max-w-5xl px-4 pt-20">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bar className="h-9 w-9 rounded-full" />
            <Bar className="h-7 w-40" />
          </div>
          <Bar className="h-9 w-32 rounded-lg" />
        </div>
        <div className="flex flex-col gap-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-xl border border-border/40 p-4">
              <Bar className="h-10 w-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Bar className="h-4 w-[min(420px,85%)]" />
                <Bar className="h-3 w-[min(260px,60%)]" />
              </div>
              <Bar className="hidden h-3 w-16 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Purchases: page header, tabs, then the purchased items. */
export function PurchasesSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 mt-10" aria-hidden="true">
      <Bar className="h-6 w-28 rounded-full" />
      <Bar className="mt-4 h-10 w-[min(360px,80%)]" />
      <Bar className="mt-3 h-4 w-[min(520px,95%)]" />
      <Bar className="mt-8 h-12 w-[min(420px,100%)] rounded-full" />
      <div className="mt-8">
        <CardGrid />
      </div>
    </div>
  );
}

/** Settings-style forms (profile, payout, delete account): header, then a form card.
 * `cover` adds the profile page's cover banner and avatar. */
export function FormPageSkeleton({ cover = false }: { cover?: boolean }) {
  return (
    <div className="min-h-screen px-4 pb-12 pt-24 sm:px-6 lg:px-8" aria-hidden="true">
      <div className="mx-auto max-w-4xl">
        {cover ? (
          <div className="relative mb-16">
            <Bar className="h-40 w-full rounded-2xl sm:h-52" />
            <Bar className="absolute -bottom-12 left-6 h-24 w-24 rounded-full border-4 border-background" />
          </div>
        ) : (
          <>
            <Bar className="mb-6 h-4 w-24" />
            <Bar className="h-8 w-[min(300px,80%)]" />
            <Bar className="mt-3 h-4 w-[min(460px,95%)]" />
          </>
        )}
        <div className="mt-8 flex flex-col gap-5 rounded-2xl border border-border/40 p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field />
            <Field />
          </div>
          <Field />
          <Field />
          <Field tall />
          <div className="flex justify-end">
            <Bar className="h-11 w-36 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Full-viewport AI chat: history sidebar, empty conversation, composer at the bottom.
 * Fills the flex column that full-viewport routes provide (see PageFrame). */
export function ChatSkeleton() {
  return (
    // Mirrors the real chat: history sidebar is a collapsed 56px icon rail (md+),
    // the main area is the Discover gallery with a back button top-left, and the
    // composer sits at the bottom at max-w-3xl.
    <div className="flex min-h-0 flex-1" aria-hidden="true">
      <div className="hidden w-14 shrink-0 flex-col items-center gap-4 border-r border-border/40 py-4 md:flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Bar key={i} className="h-8 w-8 rounded-full" />
        ))}
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="absolute left-3 top-3 z-10 flex items-center gap-2 sm:left-4 sm:top-4">
          <Bar className="h-9 w-9 rounded-xl" />
          <Bar className="h-9 w-9 rounded-xl md:hidden" />
          <Bar className="h-9 w-9 rounded-xl md:hidden" />
        </div>
        {/* Discover gallery: mixed-height tiles, cropped by the composer overlay */}
        <div className="grid flex-1 grid-cols-2 content-start gap-3 overflow-hidden px-3 pt-16 md:grid-cols-3 md:px-4 xl:grid-cols-4">
          {[64, 44, 52, 72, 48, 60, 56, 40].map((h, i) => (
            <Bar key={i} className="w-full rounded-2xl" style={{ height: `${h * 4}px` }} />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-3xl px-3 pb-4 md:px-4">
          <Bar className="h-24 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/** Arenas (image / text): toolbar row, then a centered prompt composer and suggestions. */
export function PromptWorkspaceSkeleton() {
  return (
    <div className="min-h-screen w-full px-4 pt-20" aria-hidden="true">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex gap-2">
          <Bar className="h-9 w-20 rounded-lg" />
          <Bar className="h-9 w-40 rounded-lg" />
        </div>
        <div className="flex gap-2">
          <Bar className="h-9 w-24 rounded-lg" />
          <Bar className="h-9 w-24 rounded-lg" />
        </div>
      </div>
      <div className="mx-auto mt-24 flex max-w-2xl flex-col items-center gap-6">
        <Bar className="h-14 w-14 rounded-2xl" />
        <Bar className="h-28 w-full rounded-2xl" />
        <div className="flex w-full flex-col gap-3">
          {[80, 65, 72, 58].map((w, i) => (
            <div key={i} style={{ width: `${w}%` }}>
              <Bar className="h-4 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Single-model tools (code, 3D shape): title, mode tabs, prompt, large output area. */
export function ToolPanelSkeleton() {
  return (
    <div className="min-h-screen w-full px-4 pt-20" aria-hidden="true">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <div className="flex items-center gap-3">
          <Bar className="h-9 w-9 rounded-lg" />
          <Bar className="h-7 w-48" />
        </div>
        <Bar className="h-4 w-64" />
        <div className="mt-4 flex gap-2">
          <Bar className="h-8 w-24 rounded-md" />
          <Bar className="h-8 w-28 rounded-md" />
        </div>
        <Bar className="h-11 w-full rounded-lg" />
        <Bar className="h-72 w-full rounded-xl" />
        <Bar className="h-10 w-full rounded-lg" />
        <div className="flex flex-wrap gap-2">
          {[120, 150, 90, 110, 140].map((w, i) => (
            <div key={i} style={{ width: w }}>
              <Bar className="h-7 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** /generate: featured template carousel, community "Discover" grid, composer bar. */
export function GenerateHubSkeleton() {
  return (
    <div className="min-h-screen w-full px-4 pt-20 sm:px-6" aria-hidden="true">
      <Bar className="h-5 w-40" />
      <div className="mt-4 flex gap-3 overflow-hidden">
        {Array.from({ length: 7 }).map((_, i) => (
          <Bar key={i} className="aspect-[3/4] w-32 shrink-0 rounded-xl sm:w-40" />
        ))}
      </div>
      <div className="mt-8 flex items-center justify-between">
        <Bar className="h-6 w-32" />
        <Bar className="h-8 w-40 rounded-full" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <Bar key={i} className="aspect-square w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

/** AI Games hub: heading, featured game banner, row of game modes. */
export function GamesHubSkeleton() {
  return (
    <div className="min-h-screen w-full px-4 pt-20 sm:px-6" aria-hidden="true">
      <div className="mx-auto max-w-6xl">
        <Bar className="h-9 w-[min(560px,90%)]" />
        <Bar className="mt-3 h-4 w-[min(480px,95%)]" />
        <Bar className="mt-8 h-72 w-full rounded-3xl sm:h-80" />
        <Bar className="mt-10 h-3 w-20" />
        <Bar className="mt-3 h-7 w-56" />
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bar key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** A single game mode (intro, stats, play, result): badge, title, main game panel, info box. */
export function GameModeSkeleton() {
  return (
    <div className="min-h-screen w-full px-4 pt-20 sm:px-6" aria-hidden="true">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <Bar className="h-7 w-44 rounded-full" />
        <Bar className="mt-4 h-10 w-[min(420px,85%)]" />
        <Bar className="mt-3 h-4 w-[min(520px,95%)]" />
        <Bar className="mt-8 h-72 w-full rounded-2xl" />
        <Bar className="mt-6 h-36 w-full rounded-2xl" />
      </div>
    </div>
  );
}

/** Business and About pages: large headline beside key numbers. */
export function MarketingHeroSkeleton() {
  return (
    <div className="min-h-screen w-full px-6 pt-28 sm:px-10" aria-hidden="true">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          <Bar className="h-3 w-24" />
          <Bar className="h-14 w-[95%]" />
          <Bar className="h-14 w-[80%]" />
          <Bar className="h-14 w-[60%]" />
          <Bar className="mt-4 h-4 w-[90%]" />
          <Bar className="h-4 w-[75%]" />
          <div className="mt-4 flex gap-3">
            <Bar className="h-11 w-40 rounded-full" />
            <Bar className="h-11 w-44 rounded-full" />
          </div>
        </div>
        <div className="hidden flex-col gap-8 lg:flex">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Bar className="h-12 w-28" />
              <Bar className="h-4 w-36" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
