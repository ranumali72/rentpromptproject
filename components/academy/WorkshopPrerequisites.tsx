'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface WorkshopPrerequisitesProps {
  prerequisites: (string | any)[];
}

function HorizontalPrereqCard({ text, index }: { text: string; index: number }) {
  const displayNum = (index + 1).toString().padStart(2, '0');

  return (
    <div className="relative overflow-hidden rounded-[20px] border border-white/5 bg-white/[0.02] p-4 sm:p-5 text-left group transition-all duration-300 hover:border-white/10 hover:bg-white/[0.04]">
      <div className="flex gap-4">
        {/* Compact Number Box */}
        <div className="flex-shrink-0">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 text-white font-bold text-xs tabular-nums transition-all duration-300 group-hover:bg-white/10 group-hover:border-white/20">
            {displayNum}
          </div>
        </div>

        <div className="flex items-center">
          <p className="text-[13px] sm:text-[14px] leading-relaxed text-white/40 font-medium group-hover:text-white/60 transition-colors duration-300">
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}

const WorkshopPrerequisites = ({ prerequisites }: WorkshopPrerequisitesProps) => {
  const items: string[] = (prerequisites || []).map((prereq) =>
    typeof prereq === 'string' ? prereq : (prereq?.point || String(prereq))
  ).filter(Boolean);

  if (!items || items.length === 0) return null;

  return (
    <section id="prerequisites" className="relative w-full overflow-hidden py-8 sm:py-12">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6">

        {/* Section Heading */}
        <div className="flex flex-col items-start mb-8 sm:mb-10 space-y-2">
          <p className="text-secondary-foreground font-bold text-[10px] sm:text-[11px] uppercase tracking-[0.2em]">
            THE FOUNDATION
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight">
            Workshop <span className="text-secondary-foreground">Pre-requisites</span>
          </h2>
          <p className="text-white/40 text-[13px] sm:text-sm font-medium">
            What You Need to Get Started
          </p>
        </div>

        <div className="relative z-10 w-full">
          {/* Unified Responsive Grid: 1 col on mobile, 2 on tablet, 3 on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
            {items.map((text, index) => (
              <HorizontalPrereqCard key={index} text={text} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkshopPrerequisites;
