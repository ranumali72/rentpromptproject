import React from "react";

const ProfileSkeleton = () => {
  return (
    <div className="w-full">
      {/* Cover and Avatar Skeleton */}
      <div className="relative mt-4 md:mt-1 flex h-[160px] md:h-[207px] w-full justify-center rounded-t-2xl bg-white/[0.02] border border-white/[0.05] animate-pulse">
        {/* Avatar skeleton */}
        <div className="absolute -bottom-[60px] left-1/2 -translate-x-1/2 -ml-[10px] md:ml-0 md:-bottom-24 md:left-8 md:translate-x-0 flex h-[120px] w-[120px] md:h-[160px] md:w-[160px] items-center justify-center rounded-full border-4 border-[#070010] bg-slate-900 shadow-xl z-20">
          <div className="w-full h-full rounded-full bg-white/[0.04] animate-pulse" />
        </div>
      </div>

      {/* Name and Detail Skeleton */}
      <div className="pb-6 pt-4 mt-16 md:mt-24 pl-0 md:pl-56 flex flex-col md:flex-row md:items-start justify-between gap-4 w-full px-4 md:px-0 text-center md:text-left">
        <div className="flex flex-col items-center md:items-start w-full md:w-auto gap-3.5">
          {/* Username & Badges */}
          <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
            <div className="h-10 w-48 bg-white/[0.04] rounded-lg animate-pulse" />
            <div className="h-7 w-20 bg-white/[0.04] rounded-full animate-pulse" />
          </div>

          {/* Socials / Followers Count */}
          <div className="h-5 w-40 bg-white/[0.04] rounded-md animate-pulse mt-1" />
        </div>

        {/* Socials & Button on right side */}
        <div className="flex flex-row md:flex-col items-center md:items-end justify-center md:justify-end gap-3.5 mt-3 w-full md:w-auto flex-wrap">
          <div className="flex items-center gap-3.5">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="w-6 h-6 rounded-full bg-white/[0.04] animate-pulse" />
            ))}
          </div>
          <div className="h-9 w-32 bg-white/[0.04] rounded-lg animate-pulse" />
        </div>
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex items-center gap-4 h-[74px] animate-pulse"
          >
            <div className="w-8 h-8 rounded-full bg-white/[0.04] shrink-0" />
            <div className="flex flex-col gap-2 w-full">
              <div className="h-4 w-1/2 bg-white/[0.04] rounded" />
              <div className="h-3 w-1/3 bg-white/[0.04] rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* API Key Strip Skeleton */}
      <div className="mt-6 mb-6 bg-white/[0.02] border border-white/[0.08] rounded-2xl px-6 py-4 flex items-center justify-between h-[74px] animate-pulse">
        <div className="flex items-center gap-3.5 w-full">
          <div className="w-10 h-10 rounded-xl bg-white/[0.04] shrink-0" />
          <div className="flex flex-col gap-2 w-full max-w-[200px]">
            <div className="h-3 w-1/3 bg-white/[0.04] rounded" />
            <div className="h-4 w-full bg-white/[0.04] rounded" />
          </div>
        </div>
      </div>

      {/* Lower Cards Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* About Yourself Skeleton */}
        <div className="bg-white/[0.02] border border-white/[0.08] rounded-2xl p-6 flex flex-col gap-6 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="h-6 w-36 bg-white/[0.04] rounded" />
            <div className="h-8 w-16 bg-white/[0.04] rounded-lg" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-[#0f0a1c]/80 border border-white/[0.06] rounded-xl p-3.5 h-[58px] flex items-center gap-3 col-span-1"
              >
                <div className="w-4 h-4 rounded bg-white/[0.04]" />
                <div className="flex flex-col gap-1 w-full">
                  <div className="h-2 w-1/2 bg-white/[0.04] rounded" />
                  <div className="h-3.5 w-3/4 bg-white/[0.04] rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social Links Skeleton */}
        <div className="bg-white/[0.02] border border-white/[0.08] rounded-2xl p-6 flex flex-col gap-6 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="h-6 w-32 bg-white/[0.04] rounded" />
            <div className="h-8 w-16 bg-white/[0.04] rounded-lg" />
          </div>
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex items-center bg-[#0f0a1c]/80 border border-white/[0.06] rounded-xl px-4 py-3 h-[58px] gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-white/[0.02] border border-white/[0.05]" />
                <div className="flex flex-col gap-1 w-full">
                  <div className="h-2 w-1/4 bg-white/[0.04] rounded" />
                  <div className="h-3 w-1/2 bg-white/[0.04] rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSkeleton;
