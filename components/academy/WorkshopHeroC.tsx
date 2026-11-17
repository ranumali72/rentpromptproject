'use client';

import React from 'react';
import WorkshopDemoPlayer from './WorkshopDemoPlayer';
import { WorkshopHeroProps, HeroBadges, HeroCTA, HeroPricePill } from './WorkshopHeroA';

// ── Variant C: Split Layout ───────────────────────────────────────────────────
// Desktop: left column = badges + title + subtitle + price + CTA
//          right column = video
// Mobile:  badges → title → video → subtitle → CTA (stacked)
// Use when: you want a side-by-side editorial feel.

export default function WorkshopHeroC({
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
    <div className="relative overflow-hidden pt-24 sm:pt-28 pb-8 sm:pb-14">
      <div className="absolute top-0 left-0 w-[600px] h-[500px] bg-purple-700/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">

        {/* One <h1> for every screen size (crawlers + screen readers); the mobile and desktop
            titles below are its visual twins, so they are aria-hidden styled text. */}
        <h1 className="sr-only">{workshopData.title}</h1>

        {/* ── Mobile layout: stacked ── */}
        <div className="flex flex-col gap-5 lg:hidden">
          <HeroBadges dateTime={workshopData.dateTime} duration={workshopData.duration} />
          <p aria-hidden="true" className="heading-1 font-black text-white leading-[1.08] tracking-tight max-[768px]:!text-[1.875rem]">
            {workshopData.title}
          </p>
          <WorkshopDemoPlayer videoUrl={videoUrl} thumbnailUrl={thumbnailUrl} imageSizes="100vw" />
          <p className="text-white/55 text-base leading-relaxed">{workshopData.subtitle}</p>
          <div className="flex flex-col gap-3">
            <HeroPricePill isFree={isFree} price={workshopData.price} originalPrice={workshopData.originalPrice} />
            <HeroCTA ctaText={ctaText} />
          </div>
        </div>

        {/* ── Desktop layout: two columns ── */}
        <div className="hidden lg:grid grid-cols-2 gap-10 xl:gap-16 items-center">

          {/* Left: text content */}
          <div className="space-y-6">
            {/* 1. Badges */}
            <HeroBadges dateTime={workshopData.dateTime} duration={workshopData.duration} />

            {/* 2. Title */}
            {/* Visual title (desktop); the page's <h1> is the sr-only one above. heading-1 keeps the h1 look. */}
            <p aria-hidden="true" className="heading-1 font-black text-white leading-[1.06] tracking-tight text-[clamp(2rem,3.5vw,3.5rem)]">
              {workshopData.title}
            </p>

            {/* 3. Subtitle */}
            <p className="text-white/55 text-lg leading-relaxed max-w-lg">
              {workshopData.subtitle}
            </p>

            {/* 4. Price */}
            <HeroPricePill
              isFree={isFree}
              price={workshopData.price}
              originalPrice={workshopData.originalPrice}
            />

            {/* 5. CTA */}
            <HeroCTA ctaText={ctaText} />
          </div>

          {/* Right: video */}
          <div className="relative">
            <div className="absolute -inset-4 bg-purple-600/5 blur-[60px] rounded-full opacity-50 pointer-events-none" />
            <WorkshopDemoPlayer
              videoUrl={videoUrl}
              thumbnailUrl={thumbnailUrl}
              imageSizes="(max-width: 1400px) 50vw, 700px"
            />
          </div>

        </div>
      </div>
    </div>
  );
}
