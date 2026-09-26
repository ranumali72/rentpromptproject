"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./page.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";

// ── Loading fallbacks for the dynamic imports below ──────────────────────────
// Each `dynamic(..., { ssr: false })` renders NOTHING while its chunk is
// still downloading. With no fallback, that gap collapses to zero height,
// so the flex-1 <main> in LayoutWrapper shrinks to ~one viewport and the
// footer (its next sibling) flashes into view right under the hero until
// the chunks arrive. These reserve roughly the real section height so the
// page doesn't collapse and the footer stays where it belongs.
const ReelSkeleton = () => (
  <div className="py-8 sm:py-16 md:py-20">
    <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6 mb-6 sm:mb-8">
      <div className="h-7 w-56 bg-card/30 animate-pulse rounded-md" />
    </div>
    <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`h-[350px] w-full bg-card/30 animate-pulse rounded-xl border border-border/50 ${
              i >= 2 ? "hidden lg:block" : ""
            }`}
          />
        ))}
      </div>
    </div>
  </div>
);
const BlockSkeleton = (heightClass: string) => () => (
  <div className={`w-full bg-card/20 animate-pulse rounded-xl ${heightClass}`} />
);

export const Steps = dynamic(() => import("@/components/home/Steps"), { ssr: false });

export const RappReel = dynamic(() => import("@/components/Rappreel"), { ssr: false, loading: ReelSkeleton });

export const ProductReel = dynamic(() => import("@/components/ProductReel"), { ssr: false, loading: ReelSkeleton });

export const LatestModelsReel = dynamic(() => import("@/components/home/LatestModelsReel"), { ssr: false, loading: ReelSkeleton });

export const ProblemSection = dynamic(() => import("@/components/home/ProblemSection"), { ssr: false });

export const FloatingIconsSection = dynamic(() => import("@/components/home/providers"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[500px] md:min-h-[650px]"),
});

export const FixesSection = dynamic(() => import("@/components/home/FixesSection"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[400px] md:min-h-[500px]"),
});

export const DiffPeople = dynamic(() => import("@/components/home/DiffPeople"), { ssr: false });

export const UnfairAdvantageSection = dynamic(() => import("@/components/home/UnfairAdvantageSection"), { ssr: false });

export const Counter = dynamic(() => import("@/components/main/counter"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[120px] sm:min-h-[160px]"),
});

export const Cta = dynamic(() => import("@/components/home/Cta"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[350px] md:min-h-[450px]"),
});
