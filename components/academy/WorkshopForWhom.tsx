'use client';

import React from 'react';
import { Check } from 'lucide-react';

const DEFAULT_POINTS = [
  { text: 'Freelancers ready to increase their income', icon: '💼' },
  { text: 'Students from any academic background', icon: '🎓' },
  { text: 'Complete beginners and first-time builders', icon: '🌱' },
  { text: 'Career switchers entering AI', icon: '🔄' },
  { text: 'Startup and product-minded people', icon: '💡' },
  { text: 'Anyone tired of just watching and ready to build', icon: '🔥' },
];

const DEFAULT_REQUIREMENTS = [
  'A laptop',
  'Internet connection',
  'Basic familiarity with web tools',
  'No prior coding or AI experience required.',
];

interface ForWhomItem {
  text: string;
  icon?: string;
}

interface WorkshopForWhomProps {
  items?: ForWhomItem[];
  requirements?: { text: string }[];
  sectionBadge?: string;
  sectionHeading?: string;
  sectionSubheading?: string;
  requirementsLabel?: string;
  personImage?: string;
  personName?: string;
  personTitle?: string;
}

export default function WorkshopForWhom({
  items,
  requirements,
  sectionBadge = 'Who It Is For',
  sectionHeading = 'This workshop is built for you if…',
  sectionSubheading = 'This workshop is designed to help you transition from curiosity to capability.',
  requirementsLabel = 'WHAT YOU NEED TO BRING',
}: WorkshopForWhomProps) {
  const points = items && items.length > 0 ? items : DEFAULT_POINTS;
  const reqItems =
    requirements && requirements.length > 0
      ? requirements.map((r) => r.text)
      : DEFAULT_REQUIREMENTS;

  return (
    <section className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">

        {/* Section Heading */}
        <div className="mb-12 md:mb-16">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            {sectionBadge}
          </p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            {sectionHeading}
          </h2>
          <p className="text-white/40 text-base md:text-lg font-medium max-w-2xl">
            {sectionSubheading}
          </p>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-stretch max-w-6xl mx-auto lg:flex">

          {/* Left Column: Audience Chips */}
          <div className="flex flex-wrap items-start content-start gap-3">
            {points.map((point, index) => (
              <div
                key={index}
                className="flex items-center gap-3 px-5 py-3 rounded-full bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] transition-colors"
              >
                {point.icon && <span className="text-xl">{point.icon}</span>}
                <p className="text-white font-semibold text-sm tracking-tight">
                  {point.text}
                </p>
              </div>
            ))}
          </div>

          {/* Right Column: Requirements Card */}
          <div className="relative w-full h-full">
            <div className="absolute -inset-1 bg-secondary-foreground/5 rounded-[1.5rem] blur-xl opacity-40" />

            <div className="relative h-full border border-white/10 rounded-[1.5rem] p-6 sm:p-4 flex flex-col justify-between shadow-2xl">
              <div>
                <p className="text-white/40 font-bold text-[9px] uppercase tracking-[0.2em] mb-6">
                  {requirementsLabel}
                </p>

                <div className="space-y-4">
                  {reqItems.map((req, i) => (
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
