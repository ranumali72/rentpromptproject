'use client';

import React from 'react';
import WorkshopDemoPlayer from './WorkshopDemoPlayer';
import { WorkshopHeroProps, HeroBadges, HeroCTA, HeroPricePill } from './WorkshopHeroA';

// ── Variant D: Video-First / Cinematic ────────────────────────────────────────
// Order: video (wide, top) → badges → title → subtitle → price + CTA
// Use when: the demo video is strong enough to be the first impression.

export default function WorkshopHeroD({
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
    <div className="relative overflow-hidden pt-24 sm:pt-28 pb-4 sm:pb-10">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[500px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10 space-y-6 sm:space-y-8">

        {/* 1. Video — full width, at the very top */}
        <div className="w-full max-w-5xl mx-auto">
          <WorkshopDemoPlayer
            videoUrl={videoUrl}
            thumbnailUrl={thumbnailUrl}
            imageSizes="(max-width: 768px) 100vw, 1000px"
          />
        </div>

        {/* 2–5. Text block — centered below the video */}
        <div className="text-left sm:text-center space-y-4 max-w-3xl mx-auto">

          {/* 2. Badges */}
          <div className="flex justify-start sm:justify-center">
            <HeroBadges dateTime={workshopData.dateTime} duration={workshopData.duration} />
          </div>

          {/* 3. Title */}
          <h1 className="font-black text-white leading-[1.08] tracking-tight">
            {workshopData.title}
          </h1>

          {/* 4. Subtitle */}
          <p className="text-white/55 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            {workshopData.subtitle}
          </p>

          {/* 5. Price + CTA */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-start sm:justify-center gap-3 pt-2">
            <HeroPricePill
              isFree={isFree}
              price={workshopData.price}
              originalPrice={workshopData.originalPrice}
            />
            <HeroCTA ctaText={ctaText} />
          </div>

        </div>

      </div>
    </div>
  );
}
