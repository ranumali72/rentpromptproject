'use client';

import React from 'react';
import { Check } from 'lucide-react';

export default function WorkshopForWhom() {
  const points = [
    { text: 'Freelancers ready to increase their income', icon: '💼' },
    { text: 'Students from any academic background', icon: '🎓' },
    { text: 'Complete beginners and first-time builders', icon: '🌱' },
    { text: 'Career switchers entering AI', icon: '🔄' },
    { text: 'Startup and product-minded people', icon: '💡' },
    { text: 'Anyone tired of just watching and ready to build', icon: '🔥' }
  ];

  const requirements = [
    'A laptop',
    'Internet connection',
    'Basic familiarity with web tools',
    'No prior coding or AI experience required.'
  ];

  return (
    <section className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Heading - Updated to match standardized pattern */}
        <div className="mb-12 md:mb-16">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
           Who It Is For
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            This workshop is built for you if…
          </h2>
          <p className="text-white/40 text-base md:text-lg font-medium max-w-2xl">
            This workshop is designed to help you transition from curiosity to capability.
          </p>
        </div>

        {/* 2-Column Grid - Constrained width to bring columns closer on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-stretch max-w-6xl mx-auto">
          
          {/* Left Column: Points - Now using Badge Chips */}
          <div className="flex flex-wrap items-start content-start gap-3">
            {points.map((point, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 px-5 py-3 rounded-full bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] transition-colors"
              >
                <span className="text-xl">{point.icon}</span>
                <p className="text-white font-semibold text-sm sm:text-base tracking-tight">
                  {point.text}
                </p>
              </div>
            ))}
          </div>

          {/* Right Column: Requirements Card - Compact & Matching height */}
          <div className="relative w-full h-full">
            <div className="absolute -inset-1 bg-secondary-foreground/5 rounded-[1.5rem] blur-xl opacity-40" />
            
            <div className="relative h-full border border-white/10 rounded-[1.5rem] p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
              <div>
                <p className="text-white/40 font-bold text-[9px] uppercase tracking-[0.2em] mb-6">WHAT YOU NEED TO BRING</p>
                
                <div className="space-y-4">
                  {requirements.map((req, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-5 h-5 rounded-full bg-secondary-foreground flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-[#0a0a0c] stroke-[4]" />
                      </div>
                      <p className="text-white/80 text-base font-bold leading-tight">
                        {req}
                      </p>
                    </div>
                  ))}
                </div>
              </div>


            </div>
          </div>

        </div>
      </div>
    </section>
  );
}