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
}

const DEFAULT_ITEMS: ForWhomItem[] = [
  { 
    title: 'Freelancers wanting higher-paying work',
    icon: 'https://testassets.rentprompts.com/Screenshot 2026-05-04 at 8-1454a46bb89a.webp'
  },
  { 
    title: 'Employees wanting to stay AI-relevant',
    icon: 'https://testassets.rentprompts.com/Screenshot 2026-05-04 at 8-1454a46bb89a.webp'
  },
  { 
    title: 'Beginners with zero technical background',
    icon: 'https://testassets.rentprompts.com/Screenshot 2026-05-04 at 8-1454a46bb89a.webp'
  },
];

export default function WorkshopForWhom({
  items,
  heading = 'Who is this workshop for?',
}: WorkshopForWhomProps) {
  const points = items && items.length > 0 ? items : DEFAULT_ITEMS;

  return (
    <section className="w-full py-24 sm:py-32 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Heading */}
        <div className="text-center mb-20 space-y-4">
          <h2 className="text-[32px] md:text-[56px] lg:text-[64px] font-black text-white tracking-tight leading-[1.1]">
            {heading}
          </h2>
        </div>

        {/* 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          {points.map((item, i) => (
            <div key={i} className="flex flex-col items-center">
              {/* Premium Icon Card */}
              <div className="relative mb-10 transition-all duration-500 transform">
                {/* The Bright White Glow/Aura (from reference) */}
                <div className="absolute inset-0 bg-white/30 blur-[40px] rounded-[32px]" />
                
                {/* The Grey Shadow Block (Offset) */}
                <div className="absolute inset-0 bg-[#757575] rounded-[32px] translate-y-4 translate-x-4 -z-10" />

                {/* The Main White Card - Padding removed for "Full" look */}
                <div className="relative w-40 h-40 sm:w-44 sm:h-44 md:w-48 md:h-48 bg-white rounded-[32px] flex items-center justify-center shadow-xl overflow-hidden">
                  {item.icon ? (
                    <div className="relative w-full h-full z-10">
                      <Image
                        src={item.icon}
                        alt={item.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 160px, 200px"
                      />
                    </div>
                  ) : (
                    <div className="z-10 w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
                      <span className="text-4xl text-gray-300">✨</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Title */}
              <h3 className="text-white text-xl sm:text-2xl font-bold text-center leading-snug tracking-tight max-w-[300px] mt-4">
                {item.title}
              </h3>
              
              {item.description && (
                <p className="mt-4 text-white/40 text-center text-sm sm:text-base max-w-[250px]">
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}