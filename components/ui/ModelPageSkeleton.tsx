"use client";

import React from "react";

const Shimmer = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded-lg bg-secondary/60 ${className}`} />
);

const ModelPageSkeleton = () => {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans pt-[80px] md:pt-[100px] px-4 md:px-6">

      {/* ── HEADER ── */}
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-0">

        {/* Back button */}
        <div className="mb-4 flex w-full justify-start">
          <Shimmer className="h-8 w-24" />
        </div>

        {/* Top row: logo + title + action buttons */}
        <div className="flex w-full flex-col gap-4">
          <div className="flex w-full flex-col md:flex-row md:items-start justify-between gap-4">

            {/* Left: org icon + title block */}
            <div className="min-w-0 flex-1 flex items-start gap-4">
              <Shimmer className="mt-1 h-12 w-12 rounded-xl shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <Shimmer className="h-3 w-20" />
                <div className="flex items-center gap-2 flex-wrap">
                  <Shimmer className="h-7 w-52 md:w-72 rounded-md" />
                  <Shimmer className="h-6 w-6 rounded-md" />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Shimmer className="h-5 w-24 rounded-full" />
                  <Shimmer className="h-5 w-16 rounded-full" />
                </div>
              </div>
            </div>

            {/* Right: action buttons */}
            <div className="flex flex-row md:flex-col gap-3 shrink-0 w-full md:w-auto">
              <Shimmer className="h-9 w-full md:w-[160px] rounded-xl" />
              <Shimmer className="h-9 w-full md:w-[160px] rounded-xl" />
            </div>
          </div>

          {/* Description + pricing */}
          <div className="w-full space-y-2 mt-1">
            <Shimmer className="h-4 w-full max-w-2xl rounded" />
            <Shimmer className="h-4 w-3/4 max-w-lg rounded" />
            <div className="flex items-center gap-2 mt-3">
              <Shimmer className="h-4 w-4 rounded" />
              <Shimmer className="h-4 w-48 rounded" />
            </div>
          </div>
        </div>

        {/* Model Controls Row */}
        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-6 w-full mt-6 mb-6">
          <div className="flex flex-row items-center gap-4">
            <Shimmer className="h-3 w-20 rounded" />
            <Shimmer className="h-9 w-32 rounded-xl" />
          </div>
          <Shimmer className="h-9 w-52 rounded-2xl" />
        </div>
      </div>

      {/* ── TABS BAR ── */}
      <div className="h-[52px] mb-10">
        <div className="relative z-[49] border-y border-border shadow-sm">
          <div className="max-w-7xl mx-auto">
            <div className="flex overflow-x-auto no-scrollbar gap-2 py-2.5">
              {["Playground", "Examples", "API"].map((t) => (
                <Shimmer key={t} className="h-8 w-24 rounded-full shrink-0" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── PLAYGROUND SKELETON ── */}
      <main className="max-w-7xl mx-auto space-y-24">
        <section className="scroll-mt-40">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-stretch">

            {/* Input card */}
            <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col gap-4 min-h-[400px]">
              <div className="flex items-center justify-between">
                <Shimmer className="h-6 w-16 rounded" />
              </div>
              <div className="space-y-2 flex-1">
                <Shimmer className="h-4 w-28 rounded" />
                <Shimmer className="h-[120px] w-full rounded-xl" />
              </div>
              <div className="space-y-3 pt-3 border-t border-border">
                <Shimmer className="h-3 w-32 rounded" />
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Shimmer className="h-4 w-28 rounded" />
                    <Shimmer className="h-8 w-32 rounded-lg" />
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-border flex gap-2 justify-end">
                <Shimmer className="h-8 w-16 rounded-xl" />
                <Shimmer className="h-8 w-16 rounded-xl" />
              </div>
            </div>

            {/* Output card */}
            <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col gap-4 min-h-[400px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shimmer className="h-6 w-16 rounded" />
                  <Shimmer className="h-5 w-12 rounded-md" />
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <Shimmer className="w-full aspect-square max-h-[320px] rounded-xl" />
              </div>
            </div>

          </div>
        </section>

        {/* Examples skeleton */}
        <section className="scroll-mt-48">
          <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card">
            <div className="pb-4 border-b border-border space-y-2">
              <Shimmer className="h-6 w-24 rounded" />
              <Shimmer className="h-4 w-64 rounded" />
            </div>
            <div className="py-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Shimmer key={i} className="aspect-square rounded-xl" />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ModelPageSkeleton;
