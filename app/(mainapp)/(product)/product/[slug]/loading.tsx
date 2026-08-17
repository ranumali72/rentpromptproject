const Shimmer = ({ className = "" }: { className?: string }) => (
  <div
    className={`bg-white/5 border border-white/5 rounded-md animate-pulse ${className}`}
    aria-hidden="true"
  />
);


export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex items-start justify-center pt-16 pb-32 px-4">
      <div className="w-full max-w-3xl flex flex-col items-center gap-6">
        <Shimmer className="h-8 w-40 rounded-full" />

        <div className="w-full flex flex-col items-center gap-3">
          <Shimmer className="h-10 w-3/4 max-w-xl rounded" />
          <Shimmer className="h-10 w-1/2 max-w-md rounded" />
        </div>

        <Shimmer className="w-full max-w-md aspect-[4/3] rounded-2xl" />

        <div className="flex items-center gap-3">
          <Shimmer className="h-10 w-32 rounded-full" />
          <Shimmer className="h-10 w-10 rounded-full" />
          <Shimmer className="h-10 w-10 rounded-full" />
        </div>

        <div className="w-full flex flex-col gap-3 mt-4">
          <Shimmer className="h-4 w-full rounded" />
          <Shimmer className="h-4 w-[92%] rounded" />
          <Shimmer className="h-4 w-[80%] rounded" />
        </div>
      </div>
    </div>
  );
}
