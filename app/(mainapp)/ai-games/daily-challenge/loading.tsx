import { Flame } from "lucide-react"
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

// Route-level skeleton shown instantly on refresh/navigation, before the
// client page component mounts and hydrates. Mirrors page.tsx layout so the
// screen never flashes blank (the page's own entrance animations start at
// opacity:0, so without this the header + play card appear empty until JS runs).
// The header text below is static (identical to DailyChallengeLanding.tsx) so
// it renders for real instead of a skeleton — only data-dependent sections stay skeletal.
function DailyChallengeLoading() {
  return (
    <div className="min-h-screen bg-[#070010] px-4 pb-16 pt-24 text-white">
      <div className="mx-auto max-w-5xl">
        {/* Back button placeholder */}
        <div className="mb-6 h-9 w-24 animate-pulse rounded-lg bg-white/5" />

        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5">
            <Flame className="h-4 w-4 text-violet-400" />
            <span className="text-sm font-medium text-violet-300">One Image Challenge · Easy</span>
          </div>
          {/* Not an <h1>: the real page renders the same header as the page's only <h1>. heading-1 +
              the mobile size keep it pixel-identical to an h1. */}
          <p className="heading-1 mb-4 text-4xl font-black tracking-tight md:text-6xl max-[768px]:!text-[1.875rem]">
            Daily <span className="text-secondary-foreground">Image Challenge</span>
          </p>
          <p className="mx-auto max-w-2xl text-lg text-[hsl(var(--muted-foreground))]">
            Everyone gets the <span className="font-semibold text-white">same challenge</span> today. Write the prompt that recreates it best.
            The closest 3 prompts win joules at midnight — <span className="font-semibold text-violet-300">one attempt each</span>.
          </p>
        </div>

        {/* Reset + prizes strip */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 w-28 animate-pulse rounded-full bg-white/5" />
          ))}
        </div>

        {/* Play card + leaderboard */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          {/* Play card */}
          <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#1a1033] to-[#0e061b] p-6 md:p-8">
            <div className="flex flex-col items-center justify-center py-6">
              <div className="mb-4 h-12 w-12 animate-pulse rounded-full bg-white/5" />
              <div className="mb-3 h-6 w-52 animate-pulse rounded-lg bg-white/5" />
              <div className="mb-6 h-4 w-64 animate-pulse rounded bg-white/5" />
              <div className="h-12 w-48 animate-pulse rounded-xl bg-white/5" />
            </div>
          </div>

          {/* Leaderboard */}
          <div className="rounded-3xl border border-[#352c45] bg-[#15102a] p-5">
            <div className="mb-4 h-6 w-40 animate-pulse rounded bg-white/5" />
            <div className="mb-4 h-11 w-full animate-pulse rounded-xl bg-[#0d0918]" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#120c1f] p-3">
                  <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-white/5" />
                  <div className="h-3 w-24 animate-pulse rounded bg-white/5" />
                  <div className="ml-auto h-3 w-12 animate-pulse rounded bg-white/5" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <DailyChallengeLoading />
    </>
  );
}
