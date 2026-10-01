const Shimmer = ({ className = "" }: { className?: string }) => (
  <div
    className={`bg-white/5 border border-white/5 rounded-md animate-pulse ${className}`}
    aria-hidden="true"
  />
);

const CheckRow = () => (
  <div className="flex items-center gap-2">
    <div className="w-4 h-4 rounded-full bg-green-500/20 flex-shrink-0 animate-pulse" />
    <Shimmer className="h-4 w-44" />
  </div>
);

type DetailPageSkeletonVariant = "product" | "ai-app";

interface DetailPageSkeletonProps {
  variant: DetailPageSkeletonVariant;
}

// Shared loading placeholder for the product and AI-app detail pages. The two
// pages differ in real ways — product has a sticky buy bar, a promo strip, a
// star-rating row and a "what's included" checklist that the AI-app page has
// none of — so `variant` gates just those pieces rather than forcing one
// layout to fake the other's shape.
export default function DetailPageSkeleton({ variant }: DetailPageSkeletonProps) {
  const isProduct = variant === "product";

  return (
    <>
      {isProduct && (
        // Sticky header bar (fixed bottom on mobile, fixed top on desktop) —
        // only the product page has this persistent buy bar.
        <div className="fixed inset-x-0 bottom-0 md:top-[var(--rp-announcement-h,0px)] md:bottom-auto z-50 bg-background/95 border-t border-border md:border-t-0 md:border-b shadow-lg">
          <div className="px-4 sm:px-6 md:px-8 py-3 md:py-4 flex items-center justify-between gap-4 min-h-[52px] sm:min-h-[64px]">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Shimmer className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg flex-shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <Shimmer className="h-3 w-32 sm:w-48" />
                <Shimmer className="h-5 w-20 sm:w-28" />
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Shimmer className="hidden md:block h-9 w-9 rounded-full" />
              <Shimmer className="hidden md:block h-9 w-9 rounded-full" />
              <Shimmer className="h-10 w-28 sm:w-32 rounded-md" />
            </div>
          </div>
        </div>
      )}

      <div
        className={
          isProduct
            ? "flex flex-col pt-[52px] md:pt-[64px] mx-auto max-w-7xl overflow-hidden"
            : "flex flex-col pt-16 md:pt-20 mx-auto max-w-7xl overflow-hidden"
        }
      >
        <div className="min-h-screen bg-background">
          {/* Hero section */}
          <div className="bg-card border-b border-border w-full">
            <div
              className={
                isProduct
                  ? "mx-auto max-w-7xl px-4 sm:px-6 pt-3 sm:pt-5 pb-10"
                  : "mx-auto max-w-7xl px-4 py-8 md:py-10 lg:pl-14 lg:pr-8"
              }
            >
              <div className="flex flex-col lg:flex-row items-start gap-6 sm:gap-8 px-0 sm:px-4">
                {/* Left: main image (+ thumbnails on product) */}
                <div className="w-full lg:w-1/2">
                  {isProduct && (
                    <div className="mb-2 sm:mb-3 flex justify-start">
                      <Shimmer className="h-[28px] w-[140px] rounded-md" />
                    </div>
                  )}
                  <Shimmer className="w-full h-[280px] sm:h-[380px] md:h-[440px] rounded-lg" />
                  {isProduct && (
                    <div className="flex gap-3 mt-2">
                      {[0, 1, 2, 3].map((i) => (
                        <Shimmer key={i} className="w-16 h-16 rounded" />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: title / creator / price + action row */}
                <div className="lg:w-1/2 w-full space-y-5 pt-1">
                  <div className="space-y-2">
                    <Shimmer className="h-9 w-4/5 rounded" />
                    <Shimmer className="h-9 w-3/5 rounded" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="flex items-center gap-2">
                      <Shimmer className="w-8 h-8 rounded-full" />
                      <Shimmer className="h-4 w-28 rounded" />
                    </div>
                    <Shimmer className="h-4 w-16 rounded" />
                    {isProduct && <Shimmer className="h-4 w-10 rounded" />}
                    <Shimmer className="h-6 w-24 rounded-full" />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Shimmer className="h-12 w-24 rounded" />
                      {isProduct && <Shimmer className="w-8 h-8 rounded-full" />}
                      <Shimmer className="hidden sm:block h-10 w-32 rounded-md" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Shimmer className="h-9 w-20 rounded-full" />
                      <Shimmer className="h-9 w-9 rounded-full" />
                    </div>
                  </div>

                  <Shimmer className="sm:hidden h-12 w-full rounded-md" />

                  {isProduct && (
                    <>
                      {/* "Free 10 coins with signup" promo strip */}
                      <div className="flex items-center gap-2">
                        <Shimmer className="h-4 w-8 rounded" />
                        <Shimmer className="h-4 w-6 rounded" />
                        <Shimmer className="w-5 h-5 rounded-full" />
                        <Shimmer className="h-4 w-20 rounded" />
                      </div>

                      {/* Star rating row */}
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {[0, 1, 2, 3, 4].map((i) => (
                            <Shimmer key={i} className="w-5 h-5 rounded" />
                          ))}
                        </div>
                        <Shimmer className="h-4 w-28 rounded" />
                      </div>

                      {/* What's included */}
                      <div className="space-y-3 rounded-xl border border-border/60 bg-background/40 p-4 sm:border-0 sm:bg-transparent sm:p-0">
                        <Shimmer className="h-5 w-36 rounded" />
                        <div className="space-y-2">
                          <CheckRow />
                          <CheckRow />
                          <CheckRow />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main content + sidebar */}
          <div className="max-w-7xl mx-auto px-4 py-5 sm:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-3 sm:px-0">
              {/* Left: description/overview + comments/reviews */}
              <div className="lg:col-span-2 space-y-8 order-2 lg:order-1">
                <div className="bg-card rounded-lg border border-border p-6 shadow-lg">
                  <Shimmer className="h-6 w-36 rounded mb-5" />
                  <div className="space-y-2.5">
                    <Shimmer className="h-4 w-full rounded" />
                    <Shimmer className="h-4 w-[95%] rounded" />
                    <Shimmer className="h-4 w-[90%] rounded" />
                    <Shimmer className="h-4 w-[85%] rounded" />
                    {isProduct && (
                      <>
                        <Shimmer className="h-4 w-[75%] rounded" />
                        <Shimmer className="h-4 w-[60%] rounded" />
                      </>
                    )}
                  </div>
                  {isProduct && (
                    <div className="mt-5 space-y-2.5">
                      <Shimmer className="h-4 w-full rounded" />
                      <Shimmer className="h-4 w-[88%] rounded" />
                      <Shimmer className="h-4 w-[70%] rounded" />
                    </div>
                  )}
                </div>

                <div className="bg-card rounded-lg border border-border p-6 shadow-lg">
                  <Shimmer className="h-6 w-32 rounded mb-5" />
                  {isProduct && (
                    <>
                      <Shimmer className="h-20 w-full rounded-md mb-4" />
                      <Shimmer className="h-10 w-28 rounded-md ml-auto" />
                    </>
                  )}
                  <div className="mt-6 space-y-5">
                    {[0, 1].map((i) => (
                      <div key={i} className="flex gap-3">
                        <Shimmer className="w-9 h-9 rounded-full flex-shrink-0" />
                        <div className="flex-1 space-y-2">
                          <Shimmer className="h-4 w-28 rounded" />
                          <Shimmer className="h-4 w-full rounded" />
                          <Shimmer className="h-4 w-3/4 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: sidebar (desktop only) */}
              <div className="order-1 lg:order-2 space-y-6">
                <div className="hidden lg:block bg-card rounded-lg border border-border p-6 shadow-lg sticky top-6">
                  <div className="text-center space-y-4">
                    <Shimmer className="h-9 w-24 rounded mx-auto" />
                    <Shimmer className="h-12 w-full rounded-md" />
                    {isProduct && (
                      <div className="text-left space-y-2 pt-1">
                        <CheckRow />
                        <CheckRow />
                        <CheckRow />
                      </div>
                    )}
                  </div>
                </div>

                {isProduct && (
                  <div className="hidden lg:block bg-card rounded-lg border border-border p-6 shadow-lg">
                    <Shimmer className="h-6 w-40 rounded mb-4" />
                    <div className="space-y-3">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="flex justify-between">
                          <Shimmer className="h-4 w-20 rounded" />
                          <Shimmer className="h-4 w-24 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
