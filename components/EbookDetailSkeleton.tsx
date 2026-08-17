const Shimmer = ({ className = "" }: { className?: string }) => (
  <div
    className={`bg-white/5 border border-white/5 rounded-md animate-pulse ${className}`}
    aria-hidden="true"
  />
);

const CheckRow = ({ widthClass = "w-44" }: { widthClass?: string }) => (
  <div className="flex items-start gap-3">
    <div className="w-5 h-5 rounded-full bg-status-success/15 flex-shrink-0 animate-pulse mt-0.5" />
    <Shimmer className={`h-4 ${widthClass}`} />
  </div>
);

const IconRow = ({ widthClass = "w-32" }: { widthClass?: string }) => (
  <div className="flex items-center gap-3">
    <Shimmer className="w-4 h-4 rounded-sm flex-shrink-0" />
    <Shimmer className={`h-3.5 ${widthClass}`} />
  </div>
);

const RelatedCard = () => (
  <div className="w-36 sm:w-44 md:w-48 shrink-0 flex flex-col gap-2.5">
    <Shimmer className="w-full aspect-[3/4] rounded-2xl" />
    <Shimmer className="h-4 w-3/4 rounded" />
    <Shimmer className="h-3 w-1/2 rounded" />
  </div>
);

// Loading placeholder for the ebook storefront-style PDP (EbookProductDetailsClient) —
// centered hero + portrait cover + two-column trust content, unlike the left/right
// split product page that DetailPageSkeleton("product") models.
export default function EbookDetailSkeleton() {
  return (
    <>
      <div className="bg-background text-foreground pt-12 pb-32">
        <div className="max-w-6xl mx-auto">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <Shimmer className="h-9 w-24 rounded-lg mb-4" />

            <div className="flex flex-col items-center max-w-4xl mx-auto text-center mt-8">
              {/* Category pill */}
              <Shimmer className="h-7 w-40 rounded-full mb-6" />

              {/* Title */}
              <div className="w-full flex flex-col items-center gap-3 mb-6">
                <Shimmer className="h-10 sm:h-12 w-3/4 max-w-xl rounded" />
                <Shimmer className="h-10 sm:h-12 w-1/2 max-w-md rounded" />
              </div>

              {/* Subtitle */}
              <div className="w-full max-w-2xl flex flex-col items-center gap-2 mb-12">
                <Shimmer className="h-5 w-full rounded" />
                <Shimmer className="h-5 w-2/3 rounded" />
              </div>

              {/* Centered portrait cover + thumbnails */}
              <div className="w-full max-w-[400px] sm:max-w-[460px] lg:max-w-[540px] mx-auto mb-4">
                <Shimmer className="w-full aspect-[3/4] rounded-lg" />
                <div className="flex justify-center gap-2 items-center mt-4">
                  {[0, 1, 2, 3].map((i) => (
                    <Shimmer key={i} className="w-11 h-11 rounded" />
                  ))}
                </div>
              </div>

              {/* Ratings & social bar */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-5 sm:mb-6">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Shimmer key={i} className="w-5 h-5 rounded" />
                    ))}
                  </div>
                  <Shimmer className="h-4 w-24 rounded" />
                </div>
                <div className="flex items-center gap-3 sm:border-l sm:border-border sm:pl-6">
                  <Shimmer className="h-8 w-20 rounded-full" />
                  <Shimmer className="h-8 w-8 rounded-full" />
                </div>
              </div>

              {/* Two-column trust content */}
              <div className="w-full text-left lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-12 lg:items-start mt-8">
                {/* Left column */}
                <div className="flex flex-col gap-10">
                  {/* Creator tag */}
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <Shimmer className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex-shrink-0" />
                    <div className="space-y-1.5">
                      <Shimmer className="h-2.5 w-16 rounded" />
                      <Shimmer className="h-4 w-28 rounded" />
                    </div>
                  </div>

                  {/* About */}
                  <div className="space-y-3">
                    <Shimmer className="h-5 w-40 rounded" />
                    <div className="space-y-2.5">
                      <Shimmer className="h-4 w-full rounded" />
                      <Shimmer className="h-4 w-[95%] rounded" />
                      <Shimmer className="h-4 w-[88%] rounded" />
                      <Shimmer className="h-4 w-[70%] rounded" />
                    </div>
                  </div>

                  {/* What's inside */}
                  <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 space-y-5">
                    <div className="flex items-center gap-2.5">
                      <Shimmer className="w-8 h-8 rounded-lg" />
                      <Shimmer className="h-5 w-32 rounded" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                      <CheckRow widthClass="w-36" />
                      <CheckRow widthClass="w-40" />
                      <CheckRow widthClass="w-32" />
                      <CheckRow widthClass="w-44" />
                    </div>
                  </div>

                  {/* This is for you if */}
                  <div className="rounded-2xl border border-status-success/20 bg-status-success/[0.04] p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-2.5">
                      <Shimmer className="w-8 h-8 rounded-lg" />
                      <Shimmer className="h-5 w-44 rounded" />
                    </div>
                    <div className="space-y-2.5">
                      <CheckRow widthClass="w-full" />
                      <CheckRow widthClass="w-3/4" />
                      <CheckRow widthClass="w-5/6" />
                    </div>
                  </div>
                </div>

                {/* Right column */}
                <div className="flex flex-col gap-8 mt-10 lg:mt-0">
                  {/* Item details */}
                  <div className="bg-card rounded-lg border border-border p-6">
                    <Shimmer className="h-5 w-28 rounded mb-4" />

                    <Shimmer className="h-3.5 w-20 rounded mb-3" />
                    <div className="space-y-3 mb-6">
                      <IconRow widthClass="w-28" />
                      <IconRow widthClass="w-36" />
                      <IconRow widthClass="w-24" />
                    </div>

                    <div className="pt-4 border-t border-border">
                      <Shimmer className="h-3.5 w-16 rounded mb-3" />
                      <div className="space-y-3">
                        <IconRow widthClass="w-32" />
                        <IconRow widthClass="w-28" />
                      </div>
                    </div>
                  </div>

                  {/* Trust block */}
                  <div className="bg-card rounded-lg border border-border p-5 space-y-4">
                    <div className="space-y-1.5">
                      <Shimmer className="h-4 w-40 rounded" />
                      <Shimmer className="h-3 w-full rounded" />
                      <Shimmer className="h-3 w-4/5 rounded" />
                    </div>
                    <div className="h-px w-full bg-border" />
                    <div className="space-y-1.5">
                      <Shimmer className="h-4 w-36 rounded" />
                      <Shimmer className="h-3 w-full rounded" />
                      <Shimmer className="h-3 w-3/4 rounded" />
                    </div>
                  </div>
                </div>
              </div>

              {/* CTA block */}
              <div className="mt-16 mb-16 w-full max-w-4xl mx-auto">
                <div className="rounded-3xl border border-primary/20 bg-card p-8 sm:p-12 flex flex-col items-center gap-5">
                  <Shimmer className="h-3.5 w-32 rounded" />
                  <Shimmer className="h-9 w-2/3 max-w-sm rounded" />
                  <Shimmer className="h-12 w-40 rounded mt-2" />
                  <Shimmer className="h-12 w-full max-w-sm rounded-md mt-2" />
                  <Shimmer className="h-4 w-56 rounded mt-2" />
                </div>
              </div>

              {/* Reviews / FAQ / Related */}
              <div className="w-full max-w-3xl mx-auto flex flex-col gap-12 text-left">
                {/* Reviews */}
                <div className="bg-card rounded-lg border border-border p-6 shadow-lg">
                  <Shimmer className="h-6 w-32 rounded mb-5" />
                  <div className="space-y-5">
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

                {/* FAQ */}
                <div className="space-y-3">
                  <Shimmer className="h-6 w-24 rounded mb-2" />
                  {[0, 1, 2, 3].map((i) => (
                    <Shimmer key={i} className="h-14 w-full rounded-lg" />
                  ))}
                </div>

                {/* Related */}
                <div>
                  <div className="flex items-center justify-between mb-4 sm:mb-5">
                    <Shimmer className="h-6 w-48 rounded" />
                    <Shimmer className="h-4 w-16 rounded" />
                  </div>
                  <div className="flex gap-3 sm:gap-4 overflow-hidden">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <RelatedCard key={i} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky bottom action bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-t border-border p-2.5 sm:p-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 pr-2 sm:pr-4">
            <Shimmer className="hidden sm:block w-10 h-10 rounded-lg flex-shrink-0" />
            <Shimmer className="h-4 w-32 sm:w-48 rounded" />
          </div>
          <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
            <Shimmer className="h-6 w-16 rounded" />
            <Shimmer className="h-10 w-24 sm:w-28 rounded-xl" />
          </div>
        </div>
      </div>
    </>
  );
}
