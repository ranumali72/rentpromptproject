'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Rocket, Zap, Target, Brain, Lightbulb, Wrench, Package,
  Globe, Code, Palette, BarChart, Link, Trophy, CheckCircle, GraduationCap, Star
} from 'lucide-react';

interface LearnCard {
  icon?: string;
  title?: string;
  point?: string;
}

interface WorkshopWhatYouLearnProps {
  items: LearnCard[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  rocket: Rocket, zap: Zap, target: Target, brain: Brain, lightbulb: Lightbulb,
  wrench: Wrench, package: Package, globe: Globe, code: Code, palette: Palette,
  'bar-chart': BarChart, link: Link, trophy: Trophy, 'check-circle': CheckCircle,
  'graduation-cap': GraduationCap,
};

const CARD_COLORS = [
  { iconBg: 'bg-purple-500/10', iconText: 'text-purple-400' },
  { iconBg: 'bg-blue-500/10',   iconText: 'text-blue-400' },
  { iconBg: 'bg-green-500/10',  iconText: 'text-green-400' },
  { iconBg: 'bg-orange-500/10', iconText: 'text-orange-400' },
  { iconBg: 'bg-pink-500/10',   iconText: 'text-pink-400' },
  { iconBg: 'bg-cyan-500/10',   iconText: 'text-cyan-400' },
];

function LearnBentoCard({ item, index }: { item: LearnCard, index: number }) {
  const color = CARD_COLORS[index % CARD_COLORS.length];
  const IconComp = item.icon ? (ICON_MAP[item.icon] ?? Star) : Star;

  return (
    <div className="relative h-full min-h-[14.5rem] overflow-hidden rounded-[26px] border border-white/10 bg-black/80 p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_28px_80px_-46px_rgba(0,0,0,0.82)] transition-all duration-300 w-full max-w-[340px] mx-auto">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01)_40%,transparent_72%)]" />
      
      <div className="relative z-10 flex h-full flex-col items-start justify-end pb-1">
        <div className={cn(
          "mb-auto w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-black/40",
          color.iconBg,
          color.iconText
        )}>
          <IconComp className="w-5 h-5" />
        </div>
        
        <div className="text-[1.75rem] font-bold leading-tight tracking-[-0.03em] text-white">
          {item.title}
        </div>
        <p className="mt-1 max-w-[24ch] text-[16px] leading-relaxed text-white/55 font-medium">
          {item.point}
        </p>
      </div>
    </div>
  );
}

export function WorkshopWhatYouLearn({ items }: WorkshopWhatYouLearnProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, items.length]);

  if (!items || items.length === 0) return null;

  return (
    <section className="relative w-full overflow-hidden">
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex flex-col items-center mb-16 sm:mb-24">
          <h2 className="text-[35px] md:text-[50px] lg:text-[70px] font-black text-white tracking-tighter leading-tight text-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40">What You&apos;ll Learn</span>
          </h2>
        </div>

        <div className="relative z-10 w-full">
          
          {/* iPad & Desktop View: Standard Grid */}
          <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {items.map((item, index) => (
              <LearnBentoCard key={index} item={item} index={index} />
            ))}
          </div>

          {/* Mobile ONLY View: Phone Carousel */}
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
                  <LearnBentoCard item={items[activeIndex]} index={activeIndex} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation Dots */}
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {items.map((_, index) => (
                <span
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                    index === activeIndex ? "w-6 bg-white/80" : "w-1.5 bg-white/30"
                  )}
                />
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
