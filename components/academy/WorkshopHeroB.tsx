'use client';

import React from 'react';
import WorkshopDemoPlayer from './WorkshopDemoPlayer';
import { WorkshopHeroProps, HeroBadges, HeroCTA, HeroPricePill } from './WorkshopHeroA';

// ── Variant B: CTA-First ──────────────────────────────────────────────────────
// Order: badges → title → subtitle → price + CTA → video (wider, below)
// Use when: the headline + offer should convert before the user sees the demo.

export default function WorkshopHeroB({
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
      <div className="absolute -top-24 right-0 w-80 h-80 bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">

        {/* Text block — centered */}
        <div className="text-left sm:text-center space-y-4 md:space-y-5 max-w-3xl mx-auto">

          {/* 1. Badges */}
          <div className="flex justify-start sm:justify-center">
            <HeroBadges dateTime={workshopData.dateTime} duration={workshopData.duration} />
          </div>

          {/* 2. Title */}
          <h1 className="font-black text-white leading-[1.08] tracking-tight text-[clamp(2.2rem,5vw,4rem)]">
            {workshopData.title}
          </h1>

          {/* 3. Subtitle */}
          <p className="text-white/55 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            {workshopData.subtitle}
          </p>

          {/* 4. Price + CTA */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-start sm:justify-center gap-3 pt-2">
            <HeroPricePill
              isFree={isFree}
              price={workshopData.price}
              originalPrice={workshopData.originalPrice}
            />
            <HeroCTA ctaText={ctaText} />
          </div>

        </div>

        {/* 5. Video — wider, below the text block */}
        <div className="mt-8 sm:mt-10 w-full max-w-4xl mx-auto">
          <WorkshopDemoPlayer
            videoUrl={videoUrl}
            thumbnailUrl={thumbnailUrl}
            imageSizes="(max-width: 768px) 100vw, 900px"
          />
        </div>

      </div>
    </div>
  );
}
