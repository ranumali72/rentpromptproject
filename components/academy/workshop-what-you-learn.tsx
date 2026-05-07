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
}

function LearnBentoCard({ item, index }: { item: LearnCard, index: number }) {
  const displayNum = (index + 1).toString().padStart(2, '0');

  return (
    <div className="relative h-full min-h-[14rem] overflow-hidden rounded-[26px] border  border-white/10  p-7 text-left transition-all duration-500 w-full max-w-[340px] mx-auto group hover:border-white/15 hover:bg-[#000000] hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,1)]">
      
      <div className="relative z-10 flex h-full flex-col">
        {/* Clean Minimalist Number */}
        <div className="mb-6">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl transition-all duration-500 bg-white/[0.03] border border-white/10 group-hover:border-white/30 group-hover:bg-white/10 group-hover:scale-110 text-white shadow-xl tabular-nums">
            {displayNum}
          </div>
        </div>
        
        <div className="mt-auto space-y-2">
          <h4 className="text-[1.5rem] font-bold leading-tight tracking-tight text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-b group-hover:from-white group-hover:to-white/60 transition-all duration-500">
            {item.title}
          </h4>
          <p className="text-[15px] leading-relaxed text-white/40 font-medium group-hover:text-white/60 transition-colors duration-500 line-clamp-3">
            {item.point}
          </p>
        </div>
      </div>
    </div>
  );
}

export function WorkshopWhatYouLearn({ items }: WorkshopWhatYouLearnProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="w-full bg-transparent py-6 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      <div className="max-w-[1400px] ">
        <div className="mb-10 sm:mb-16 ">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            CURRICULUM
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            What You&apos;ll Learn & Build
          </h2>
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            100% hands-on. No slides. Every minute is building.
          </p>
        </div>

        <div className="relative z-10 w-full">
          
          {/* Desktop View: 3-column Grid (Only for large screens) */}
          <div className="hidden lg:grid lg:grid-cols-3 gap-6 w-full">
            {items.map((item, index) => (
              <LearnBentoCard key={index} item={item} index={index} />
            ))}
          </div>

          {/* Mobile & Tablet (iPad) View: Vertical Cards List */}
          <div className="lg:hidden w-full flex flex-col gap-4">
            {items.map((item, index) => {
              const displayNum = (index + 1).toString().padStart(2, '0');
              
              return (
                <div key={index} className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] p-6 text-left group">
                  <div className="flex items-start gap-4 mb-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-white/[0.03] border border-white/10 text-white font-black text-lg shadow-xl tabular-nums">
                      {displayNum}
                    </div>
                    <h4 className="text-lg font-bold text-white pt-2 leading-tight">
                      {item.title}
                    </h4>
                  </div>
                  <p className="text-[14px] leading-relaxed text-white/40 font-medium ml-16">
                    {item.point}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
