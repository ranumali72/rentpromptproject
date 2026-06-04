'use client';

import React from 'react';
import { cn } from "@/lib/utils";

interface LearnCard {
  icon?: string;
  title?: string;
  point?: string;
}

interface WorkshopWhatYouLearnProps {
  items: LearnCard[];
  sectionBadge?: string;
  sectionHeading?: string;
  sectionSubheading?: string;
}

function HorizontalLearnCard({ item, index }: { item: LearnCard, index: number }) {
  const displayNum = (index + 1).toString().padStart(2, '0');

  return (
    <div className="relative overflow-hidden rounded-[18px] border border-white/10 bg-white/[0.02] p-4 sm:p-5 text-left group transition-all duration-300 hover:border-white/20 hover:bg-white/[0.04]">
      <div className="flex flex-col gap-2.5">
        {/* Header: Number + Title */}
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 text-white font-bold text-xs tabular-nums">
              {displayNum}
            </div>
          </div>
          <h4 className="text-[15px] sm:text-[17px] font-bold text-white/90 leading-tight group-hover:text-white transition-colors duration-300">
            {item.title}
          </h4>
        </div>

        {/* Description: Starts from the edge of the number box */}
        <p className="text-[13px] sm:text-[14px] leading-relaxed text-white/40 font-medium group-hover:text-white/60 transition-colors duration-300">
          {item.point}
        </p>
      </div>
    </div>
  );
}

export function WorkshopWhatYouLearn({
  items,
  sectionBadge = 'CURRICULUM',
  sectionHeading = "What You'll Learn & Build",
  sectionSubheading = '100% hands-on. No slides. Every minute is building.',
}: WorkshopWhatYouLearnProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      {/* <div className="max-w-[1400px] px-4 sm:px-6"> */}
        <div className="mb-8 sm:mb-10">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            {sectionBadge}
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            {sectionHeading}
          </h2>
          <p className="text-white/40 text-base md:text-lg font-medium max-w-2xl">
            {sectionSubheading}
          </p>
        </div>

        <div className="relative z-10 w-full">
          {/* Unified Responsive Grid: 1 col on mobile, 2 on tablet, 3 on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
            {items.map((item, index) => (
              <HorizontalLearnCard key={index} item={item} index={index} />
            ))}
          </div>
        </div>
      {/* </div> */}
    </section>
  );
}
