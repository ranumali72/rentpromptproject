'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface WorkshopPrerequisitesProps {
  prerequisites: (string | any)[];
}

function PrereqBentoCard({ text, index }: { text: string; index: number }) {
  const displayNum = (index + 1).toString().padStart(2, '0');

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-white/5 bg-[#0a0a0a] p-7 text-left transition-all duration-500 w-full max-w-[340px] mx-auto group hover:border-white/15 hover:bg-[#0c0c0c] hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,1)]">
      <div className="relative z-10 flex h-full flex-col">
        {/* Number Badge */}
        <div className="mb-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl transition-all duration-500 bg-white/[0.03] border border-white/10 group-hover:border-white/30 group-hover:bg-white/10 group-hover:scale-110 text-white shadow-xl tabular-nums">
            {displayNum}
          </div>
        </div>

        <p className="text-[15px] leading-relaxed text-white/40 font-medium group-hover:text-white/60 transition-colors duration-500">
          {text}
        </p>
      </div>
    </div>
  );
}

const WorkshopPrerequisites = ({ prerequisites }: WorkshopPrerequisitesProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const items: string[] = (prerequisites || []).map((prereq) =>
    typeof prereq === 'string' ? prereq : (prereq?.point || String(prereq))
  ).filter(Boolean);

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, items.length]);

  if (!items || items.length === 0) return null;

  return (
    <section id="prerequisites" className="relative w-full overflow-hidden">
      <div className="max-w-7xl mx-auto w-full">

        {/* Section Heading */}
        <div className="flex flex-col items-center mb-16 sm:mb-24">
          <h2 className="text-[35px] md:text-[50px] lg:text-[70px] font-black text-white tracking-tighter leading-tight text-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40">
              Pre-requisites
            </span>
          </h2>
          <div className="mt-3 md:mt-5 flex flex-col items-center gap-2">
            <p className="text-purple-400 text-base md:text-lg font-semibold max-w-xl text-center tracking-wide mt-1">
              What You Need to Get Started for this workshop
            </p>
          </div>
        </div>

        <div className="relative z-10 w-full">

          {/* iPad & Desktop: Grid */}
          <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {items.map((text, index) => (
              <PrereqBentoCard key={index} text={text} index={index} />
            ))}
          </div>

          {/* Mobile: Carousel */}
          <div
            className="sm:hidden w-full flex flex-col items-center"
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            <div className="relative w-full h-[14.5rem] max-w-md [perspective:1200px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ rotateY: 88, opacity: 0, scale: 0.96, x: 24 }}
                  animate={{ rotateY: 0, opacity: 1, scale: 1, x: 0 }}
                  exit={{ rotateY: -88, opacity: 0, scale: 0.96, x: -24 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 [transform-style:preserve-3d] [backface-visibility:hidden]"
                >
                  <PrereqBentoCard text={items[activeIndex]} index={activeIndex} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Dots */}
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {items.map((_, index) => (
                <span
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                    index === activeIndex ? 'w-6 bg-white/80' : 'w-1.5 bg-white/30'
                  )}
                />
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default WorkshopPrerequisites;
