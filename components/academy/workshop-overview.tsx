'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from "framer-motion";
import { Workshop } from '@/server/payload-types';
import RichText from '@/components/RichText';
import { cn } from "@/lib/utils";
import { 
  Rocket, Flame, Star, Users, Award, Code, Folder, Target, Zap, Lightbulb, Brain, CheckCircle, Calendar, GraduationCap, Gem, Clock 
} from 'lucide-react';

const IconMap: any = {
  rocket: Rocket, fire: Flame, star: Star, users: Users, award: Award, code: Code,
  folder: Folder, target: Target, zap: Zap, lightbulb: Lightbulb, brain: Brain,
  'check-circle': CheckCircle, calendar: Calendar, 'graduation-cap': GraduationCap,
  diamond: Gem, clock: Clock
};

const CARD_COLORS = [
  { iconBg: 'bg-purple-500/10', iconText: 'text-purple-400' },
  { iconBg: 'bg-blue-500/10',   iconText: 'text-blue-400' },
  { iconBg: 'bg-green-500/10',  iconText: 'text-green-400' },
  { iconBg: 'bg-orange-500/10', iconText: 'text-orange-400' },
  { iconBg: 'bg-pink-500/10',   iconText: 'text-pink-400' },
  { iconBg: 'bg-cyan-500/10',   iconText: 'text-cyan-400' },
];

interface WorkshopOverviewProps {
  workshop: Workshop | null;
  overviewTitle?: string;
  description: any;
  duration?: string;
  displayCount?: string | number;
  highlights?: any[];
}

function WorkshopBentoCard({ item, index, isDuration = false }: { item: any, index: number, isDuration?: boolean }) {
  const color = CARD_COLORS[index % CARD_COLORS.length];
  const IconComponent = isDuration ? Clock : (IconMap[item.icon] || Star);
  
  return (
    <div className="relative h-full min-h-[14.5rem] overflow-hidden rounded-[26px] border border-white/10 bg-black/80 p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_28px_80px_-46px_rgba(0,0,0,0.82)] transition-all duration-300 w-full max-w-[340px] mx-auto">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01)_40%,transparent_72%)]" />
      
      <div className="relative z-10 flex h-full flex-col items-start justify-end pb-1">
        <div className={cn(
          "mb-auto w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-black/40",
          color.iconBg,
          color.iconText
        )}>
          <IconComponent className="w-5 h-5" />
        </div>
        
        <div className="text-[1.75rem] font-bold leading-tight tracking-[-0.03em] text-white">
          {isDuration ? '2 Hours' : item.heading}
        </div>
        <div className="mt-1 max-w-[24ch] text-[16px] leading-relaxed text-white/55 font-medium">
          {isDuration ? 'Live Session' : item.subheading}
        </div>
      </div>
    </div>
  );
}

export function WorkshopOverview({ 
  workshop, 
  overviewTitle, 
  description,
  duration = '2 Hours',
  highlights = []
}: WorkshopOverviewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const carouselItems = [{ isDuration: true }, ...highlights];

  useEffect(() => {
    if (isPaused || carouselItems.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % carouselItems.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, carouselItems.length]);

  return (
    <section className="relative w-full overflow-hidden">
      <div className="max-w-[1400px] w-full flex flex-col items-center ">
        <div className="mb-12 sm:mb-20 text-center">
          <h2 className="text-[35px] md:text-[50px] lg:text-[70px] font-black text-white tracking-tighter leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40">Workshop Overview</span>
          </h2>
        </div>

        <div className="flex flex-col md:grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          <div className="relative space-y-10 z-10 w-full max-w-2xl mx-auto lg:mx-0">
            {overviewTitle && (
              <h3 className="text-4xl md:text-5xl font-black text-white leading-[1.1] tracking-tight">
                {overviewTitle}
              </h3>
            )}
            <div className="text-lg md:text-xl text-white/70 leading-relaxed font-medium">
              {typeof description === 'object' && description !== null && 'root' in description ? (
                <RichText content={description} />
              ) : (
                <p>{String(description || 'Comprehensive workshop to advance your skills')}</p>
              )}
            </div>
          </div>

          <div className="relative z-10 w-full">
            {/* iPad & Desktop View: Standard Grid */}
            <div className="hidden sm:grid grid-cols-2 gap-6 w-full">
              <WorkshopBentoCard item={{}} index={0} isDuration={true} />
              {highlights.map((item, idx) => (
                <WorkshopBentoCard key={idx} item={item} index={idx + 1} />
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
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 [transform-style:preserve-3d] [backface-visibility:hidden]"
                  >
                    <WorkshopBentoCard 
                      item={carouselItems[activeIndex]} 
                      index={activeIndex}
                      isDuration={(carouselItems[activeIndex] as any).isDuration} 
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation Dots */}
              <div className="mt-3 flex items-center justify-center gap-1.5">
                {carouselItems.map((_, index) => (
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
      </div>
    </section>
  );
}
