'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import WorkshopDemoPlayer from './WorkshopDemoPlayer';

export interface WorkshopHeroProps {
  workshop: any;
  workshopData: {
    title: string;
    subtitle: string;
    dateTime: string;
    duration: string;
    price: string;
    originalPrice: string | null;
    discountPercent: number | null;
  };
  isFree: boolean;
  onEnroll: () => void;
  thumbnailUrl: string;
  spotsLeft?: number | null;
}

// ── Reusable pieces ────────────────────────────────────────────────────────────

export function HeroBadges({ dateTime, duration }: { dateTime: string; duration: string }) {
  return (
    <div className="flex flex-nowrap items-center gap-1.5 sm:gap-3 overflow-x-auto no-scrollbar">
      <div className="inline-flex items-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[12px] sm:text-[13px] font-black uppercase tracking-tight px-3 py-2 rounded-full backdrop-blur-sm shrink-0">
        Seats Filling Fast
      </div>
      <div className="inline-flex items-center bg-white/[0.03] border border-white/10 text-white/50 text-[12px] sm:text-[13px] font-black uppercase tracking-tight px-3 py-2 rounded-full backdrop-blur-sm shrink-0">
        {dateTime}
      </div>
      <div className="inline-flex items-center bg-white/[0.03] border border-white/10 text-white/50 text-[12px] sm:text-[13px] font-black uppercase tracking-tight px-3 py-2 rounded-full backdrop-blur-sm shrink-0">
        {duration}
      </div>
    </div>
  );
}

export function HeroCTA({ ctaText }: { ctaText: string }) {
  return (
    <Link href="#WorkshopEnroll">
      <Button
        size="lg"
        variant="gradient"
        className="w-full sm:w-auto min-w-[220px] font-bold py-7 text-base rounded-full hover:scale-[1.03] active:scale-95 transition-all duration-300 shadow-lg shadow-purple-500/10"
      >
        <span className="text-lg sm:text-2xl tracking-tight">{ctaText}</span>
      </Button>
    </Link>
  );
}

export function HeroPricePill({
  isFree,
  price,
  originalPrice,
}: {
  isFree: boolean;
  price: string;
  originalPrice: string | null;
}) {
  if (isFree) return null;
  if (!originalPrice) return null;
  return (
    <div className="inline-flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-2">
      <span className="text-white/30 line-through text-base font-medium">{originalPrice}</span>
      <span className="text-white text-base font-black">→</span>
      <span className="text-secondary-foreground text-xl font-black">{price}</span>
    </div>
  );
}

// ── Variant A: Centered Stack ─────────────────────────────────────────────────
// Order: badges → title → video (center) → subtitle → CTA

export default function WorkshopHeroA({
  workshop,
  workshopData,
  isFree,
  thumbnailUrl,
}: WorkshopHeroProps) {
  const demoVideo = workshop?.demoVideo;
  const videoUrl =
    typeof demoVideo === 'object' && demoVideo?.url
      ? demoVideo.url
      : typeof demoVideo === 'string'
      ? demoVideo
      : null;

  const ctaText = workshop?.ctaButtonText || (isFree ? 'Get Free Access' : 'Enroll Now');

  return (
    <div className="relative overflow-hidden pt-28 sm:pt-32 pb-4 sm:pb-10">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[600px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-500/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-4 md:space-y-6 relative z-10 text-left sm:text-center">

        {/* 1. Badges */}
        <div className="flex justify-start sm:justify-center">
          <HeroBadges dateTime={workshopData.dateTime} duration={workshopData.duration} />
        </div>

        {/* 2. Title */}
        <h1 className="font-black text-white leading-[1.1] tracking-tight">
          {workshopData.title}
        </h1>

        {/* 3. Video */}
        <div className="lg:px-4 sm:px-6">
          <div className="w-full max-w-2xl mx-auto mt-2">
            <WorkshopDemoPlayer videoUrl={videoUrl} thumbnailUrl={thumbnailUrl} />
          </div>
        </div>

        {/* 4. Subtitle */}
        <p className="text-white/60 text-[13px] sm:text-sm max-w-xl mx-auto leading-relaxed pt-2">
          {workshopData.subtitle}
        </p>

        {/* 5. CTA */}
        <div className="flex justify-center py-2">
          <HeroCTA ctaText={ctaText} />
        </div>

      </div>
    </div>
  );
}
