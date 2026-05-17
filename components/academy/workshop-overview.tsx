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

/* ── Resting offsets for the stacked look from CommunityAcademy ── */
const CARD_OFFSETS = [
  { top: "0px",  left: "2%",  rotate: "-3deg" },
  { top: "48px", left: "6%",  rotate: "2deg"  },
  { top: "96px", left: "4%",  rotate: "-1deg" },
  { top: "120px", left: "2%",  rotate: "3deg" },
];

function WorkshopBentoCard({ item, index, duration, isDuration = false, isActive = false }: { item: any, index: number, duration?: string, isDuration?: boolean, isActive?: boolean }) {
  const color = CARD_COLORS[index % CARD_COLORS.length];
  const IconComponent = isDuration ? Clock : (IconMap[item.icon] || Star);
  
  return (
    <div className={cn(
      "relative h-full overflow-hidden rounded-2xl border transition-all duration-500 w-full group p-6 text-left cursor-pointer",
      isActive 
        ? "bg-[#110c1d] border-primary/40 shadow-[0_20px_50px_rgba(0,0,0,0.5)] scale-[1.04]" 
        : "bg-[#0c0c0e] border-white/5 hover:bg-[#110c1d] hover:border-white/20 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-purple-500/10"
    )}>
      {/* Icon placed at Top Right */}
      <div className={cn(
        "absolute top-6 right-6 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-300 z-20",
        isActive ? "scale-110" : "group-hover:scale-110",
        color.iconBg,
        color.iconText
      )}>
        <IconComponent className="w-5 h-5" />
      </div>

      <div className="text-white text-[10px] font-bold tracking-widest uppercase mb-4 opacity-40 group-hover:opacity-100 transition-opacity">
        {isDuration ? 'WORKSHOP DURATION' : 'WORKSHOP HIGHLIGHT'}
      </div>
      
      <div className="relative z-10 space-y-2 w-full pr-2">
        <h4 className={cn(
          "text-xl md:text-2xl font-bold leading-tight transition-colors duration-300 pr-12",
          isActive ? "text-[#a78bfa]" : "text-white"
        )}>
          {isDuration ? (duration || '2 Hours') : item.heading}
        </h4>
        <p className="text-muted-foreground text-sm md:text-base leading-relaxed font-medium w-full">
          {isDuration ? 'Live Interactive session with Industry Experts Building & Monetizing ideas' : item.subheading}
        </p>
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
  const [activeIdx, setActiveIdx] = useState(0);
  const carouselItems = [{ isDuration: true }, ...highlights];

  const handleCardClick = (idx: number) => {
    setActiveIdx((prev) => (prev === idx ? (idx + 1) % carouselItems.length : idx));
  };

  return (
    <section className="relative w-full">
      <div className="max-w-[1400px] w-full flex flex-col items-start sm:items-center">
        <div className="mb-12 sm:mb-20 text-left sm:text-center w-full">
          <h2 className="text-[35px] md:text-[50px] lg:text-[70px] font-black text-white tracking-tighter leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40">Workshop Overview</span>
          </h2>
        </div>

        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-12 lg:gap-20 items-start w-full">
          
          <div className="relative space-y-10 z-10 w-full max-w-2xl">
            {overviewTitle && (
              <h3 className="text-4xl md:text-5xl lg:text-5xl font-black text-white leading-[1.1] tracking-tight">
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
            {/* Desktop View: Standard Grid */}
            <div className="hidden sm:grid grid-cols-2 gap-5 w-full">
              <WorkshopBentoCard item={{}} index={0} duration={duration} isDuration={true} />
              {highlights.map((item, idx) => (
                <WorkshopBentoCard key={idx} item={item} index={idx + 1} />
              ))}
            </div>

            {/* Mobile / Tablet wrapper — Stacked UI */}
            <div className="sm:hidden relative h-[380px] w-full max-w-[400px] mx-auto overflow-visible mt-2">
              {carouselItems.map((item, i) => {
                const offset = CARD_OFFSETS[i] || CARD_OFFSETS[0];
                const isActive = i === activeIdx;
                
                if (Math.abs(i - activeIdx) > 3 && i !== activeIdx) return null;

                return (
                  <div
                    key={i}
                    onClick={() => handleCardClick(i)}
                    style={{
                      position: "absolute",
                      top: isActive ? "70px" : offset.top,
                      left: isActive ? "4%" : offset.left,
                      width: "88%",
                      zIndex: isActive ? 30 : 10 - i,
                      transform: isActive
                        ? "rotate(0deg) scale(1.04)"
                        : `rotate(${offset.rotate}) scale(1)`,
                      transition:
                        "all 0.42s cubic-bezier(0.34,1.56,0.64,1)",
                      boxShadow: isActive
                        ? "0 24px 60px rgba(0,0,0,0.6)"
                        : "0 4px 14px rgba(0,0,0,0.3)",
                      cursor: "pointer",
                      opacity: 1,
                      pointerEvents: isActive ? "auto" : "none",
                    }}
                  >
                    <WorkshopBentoCard 
                      item={item} 
                      index={i} 
                      duration={duration}
                      isDuration={(item as any).isDuration} 
                      isActive={isActive}
                    />
                  </div>
                );
              })}

              {/* Dot indicators — mobile */}
              <div style={{ position: "absolute", bottom: "10px", left: 0, right: 0, display: "flex", justifyContent: "start", alignItems: "center", gap: "8px", height: "16px" }}>
                {carouselItems.map((_, i) => (
                  <div
                    key={i}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveIdx(i)}
                    style={{
                      width: i === activeIdx ? "16px" : "6px",
                      height: "6px",
                      borderRadius: "9999px",
                      flexShrink: 0,
                      transition: "width 0.3s ease, background-color 0.3s ease",
                      background: i === activeIdx
                        ? "hsl(var(--primary))"
                        : "rgba(148,163,184,0.4)",
                      cursor: "pointer",
                    }}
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
