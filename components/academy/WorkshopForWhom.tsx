'use client';

import React from 'react';
import Image from 'next/image';

export interface ForWhomItem {
  icon?: string;
  title: string;
  description?: string;
}

interface WorkshopForWhomProps {
  items?: ForWhomItem[];
  heading?: string;
  /** Dedicated image for this section (uploaded separately in CMS) */
  personImage?: string;
  personName?: string;
  personTitle?: string;
}

const DEFAULT_ITEMS: ForWhomItem[] = [
  { title: 'Freelancers wanting higher-paying work' },
  { title: 'Employees wanting to stay AI-relevant' },
  { title: 'Beginners with zero technical background' },
];

export default function WorkshopForWhom({
  items,
  heading = 'Who is this workshop for?',
  personImage,
  personName,
  personTitle,
}: WorkshopForWhomProps) {
  const points = items && items.length > 0 ? items : DEFAULT_ITEMS;

  return (
    <section className="w-full bg-[#09090b] py-16 sm:py-20 px-4 sm:px-6 border-t border-white/5">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-20 items-center">

          {/* ── LEFT: Person Image + Name below ── */}
          <div className="flex-shrink-0 flex flex-col items-center gap-4 w-60 sm:w-72 lg:w-80">
            {/* Circle image */}
            <div className="relative w-full aspect-square rounded-full overflow-hidden border border-purple-500/20 bg-gradient-to-br from-purple-700/30 via-purple-600/15 to-indigo-800/20 shadow-[0_0_60px_rgba(139,92,246,0.15)]">
              {personImage ? (
                <Image
                  src={personImage}
                  alt={personName || 'Speaker'}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 640px) 240px, 320px"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-7xl opacity-20">👤</span>
                </div>
              )}
            </div>

            {/* Name card — below the circle */}
            {personName && (
              <div className="w-full bg-white/8 backdrop-blur-md border border-white/12 rounded-2xl px-5 py-3.5 text-center">
                <p className="text-white font-bold text-sm sm:text-base leading-tight">{personName}</p>
                {personTitle && (
                  <p className="text-white/45 text-xs mt-1 leading-tight">
                    {personTitle}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ── RIGHT: Heading + Bullets ── */}
          <div className="flex-1 space-y-6 mt-6 lg:mt-0">
            <h2
              className="font-black text-white leading-[1.05]"
              style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}
            >
              {heading}
            </h2>

            {/* Bullet list */}
            <div className="flex flex-col divide-y divide-white/8">
              {points.map((item, i) => (
                <div key={i} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0 group">
                  {/* Circle arrow */}
                  <div className="mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border border-purple-500/50 flex items-center justify-center group-hover:border-purple-400 group-hover:bg-purple-500/10 transition-all duration-300">
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" className="text-purple-400">
                      <path
                        d="M3 8h10M9 4l4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white/85 text-sm sm:text-base font-medium leading-snug">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="text-white/40 text-xs sm:text-sm leading-relaxed mt-0.5">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}