'use client';

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from 'lucide-react';
import { cn } from "@/lib/utils";
import { SITE_STATS } from "@/lib/siteStats";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDuration(schedule: any): string {
  if (!schedule?.duration) return '2-hour';
  const d = schedule.duration;
  return `${d}-hour`;
}

function formatPrice(price: number): string {
  return `₹${price.toLocaleString('en-IN')}`;
}

// ─── Countdown Box ────────────────────────────────────────────────────────────
const TimeBox = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center justify-center bg-white/[0.03] border border-white/10 rounded-full w-[60px] h-[60px] sm:w-[75px] sm:h-[75px]">
    <span className="text-white font-black text-lg sm:text-2xl tabular-nums leading-none">
      {value.toString().padStart(2, '0')}
    </span>
    <span className="text-white/30 text-[7px] sm:text-[9px] font-bold uppercase tracking-widest mt-1">{label}</span>
  </div>
);

const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
  const [timeLeft, setTimeLeft] = useState<{ h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const calc = () => {
      const diff = +new Date(targetDate) - +new Date();
      if (diff <= 0) { setTimeLeft(null); return; }
      setTimeLeft({
        h: Math.floor((diff / (1000 * 60 * 60))),
        m: Math.floor((diff / 1000 / 60) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [targetDate]);

  const h = timeLeft?.h || 0;
  const m = timeLeft?.m || 0;
  const s = timeLeft?.s || 0;

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      <TimeBox value={h} label="HRS" />
      <span className="text-secondary-foreground/40 font-black text-xl sm:text-2xl mb-2">:</span>
      <TimeBox value={m} label="MIN" />
      <span className="text-secondary-foreground/40 font-black text-xl sm:text-2xl mb-2">:</span>
      <TimeBox value={s} label="SEC" />
    </div>
  );
};

// ─── Props ────────────────────────────────────────────────────────────────────
export interface WorkshopEnrollCTAProps {
  workshop: any;
  onEnroll: () => void;
  showCounter?: boolean;
}

export default function WorkshopEnrollCTA({
  workshop,
  onEnroll,
  showCounter = true,
}: WorkshopEnrollCTAProps) {
  const currentPrice = workshop?.pricing?.price ?? 99;
  const originalPrice = workshop?.pricing?.originalPrice ?? 999;
  const priceDisplay = formatPrice(currentPrice);
  const originalPriceDisplay = formatPrice(originalPrice);

  const durationText = formatDuration(workshop?.schedule);
  const now = new Date().getTime();
  const deadline = workshop?.registrationDeadline ? new Date(workshop.registrationDeadline).getTime() : 0;
  const start = workshop?.schedule?.startDate ? new Date(workshop.schedule.startDate).getTime() : 0;

  // Use deadline if it's in the future, otherwise use start date
  const targetDate = (deadline > now) ? workshop.registrationDeadline : workshop?.schedule?.startDate;
  const urgencyNumber = workshop?.urgencyNumber || 25;

  const ctaButtonText = workshop?.ctaButtonText || 'Enroll Now';

  const enrollSection = workshop?.enrollSection || {};
  const sectionBadge = enrollSection.badge || 'LAST STEP TO ENROLL';
  const sectionHeading = enrollSection.heading || 'Why You Should INVEST?';
  const sectionSubheading = enrollSection.subheading || 'Learn AI by creating real products and earning from them.';
  const seatsBannerText = enrollSection.seatsBannerText || '🔥 LIMITED SEATS · PRICE INCREASES AFTER THIS BATCH';
  const mobileBadge = enrollSection.mobileBadge || 'YOUR SEAT IS WAITING';
  const mobileHeading = enrollSection.mobileHeading || 'One Decision.';

  const DEFAULT_BENEFITS = ['No coding needed', 'Deploy live', 'Keep your product'];
  const enrollBenefits: string[] =
    workshop?.enrollBenefits?.length > 0
      ? workshop.enrollBenefits.map((b: any) => b.text)
      : DEFAULT_BENEFITS;

  const DEFAULT_COMMUNITY_STATS = [
    { val: SITE_STATS.members, label: 'Builders in community' },
    { val: SITE_STATS.paidOutUsd, label: 'Paid out to creators' },
    { val: '8K+', label: 'Live AI apps built' },
  ];
  const communityStats: { val: string; label: string }[] =
    workshop?.communityStats?.length > 0 ? workshop.communityStats : DEFAULT_COMMUNITY_STATS;

  const DEFAULT_FEATURES = [
    `${durationText} fully live hands-on session`,
    'Build & deploy a real AI SaaS product',
    'Exclusive Prompt bundle — included free',
    'RentPrompts platform lifetime access',
    'Portfolio-ready live project to keep',
    'Certificate of completion',
    `Access to ${SITE_STATS.members} builder community`,
  ];
  const features: string[] =
    workshop?.enrollFeatures?.length > 0
      ? workshop.enrollFeatures.map((f: any) => f.text)
      : DEFAULT_FEATURES;

  const DEFAULT_STEPS = [
    { title: 'Instant confirmation + receipt to your email' },
    { title: 'Prompt bundle delivered to your RentPrompts account within 10 mins' },
    { title: 'WhatsApp group invite sent 24hrs before the workshop' },
    { title: 'Show up with a laptop. Build something. Take it home.' },
  ];
  const registerSteps: { title: string }[] =
    workshop?.enrollSteps?.length > 0 ? workshop.enrollSteps : DEFAULT_STEPS;

  return (
    <section className="relative w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      <div className=' pb-8 sm:pb-10 md:pb-12'>
        {/* Benefits Row */}
        <div className="flex flex-nowrap items-center justify-start sm:justify-center gap-x-4 sm:gap-x-8 text-white/50 text-[12.5px] sm:text-base font-black py-3 sm:py-5 overflow-x-auto no-scrollbar">
          {enrollBenefits.map((benefit, i) => (
            <div key={i} className="flex items-center gap-1.5 shrink-0">
              <span className="text-emerald-500">✓</span> {benefit}
            </div>
          ))}
        </div>

        {/* Stats Row */}
        <div className="flex flex-row items-stretch justify-center gap-2.5 sm:gap-6 max-w-4xl mx-auto w-full px-2 sm:px-0">
          {communityStats.map((stat, i) => (
            <div key={i} className="flex-1 bg-white/[0.03] border border-white/20 rounded-2xl sm:rounded-3xl p-4 sm:p-10 text-center hover:bg-white/[0.05] transition-colors group min-w-0">
              <div className="text-[20px] sm:text-4xl font-black text-white mb-0.5 sm:mb-3 group-hover:scale-105 transition-transform duration-300 truncate">
                {stat.val}
              </div>
              <div className="text-white/30 text-[11px] sm:text-base font-bold uppercase tracking-widest leading-tight line-clamp-2 h-7 sm:h-auto">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

      </div>

      <div className="max-w-6xl mx-auto px-4">

        {/* Mobile Header - Standardized Layout */}
        <div className="lg:hidden text-left mb-10 space-y-4">
          <p className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">{mobileBadge}</p>
          <h2 className="heading-2 mb-2 text-secondary-foreground">{mobileHeading} <br /> <span className="text-secondary-foreground">{priceDisplay}.</span></h2>
          <p className="text-white/40 text-base md:text-lg font-medium max-w-2xl">{sectionSubheading}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">

          {/* Left Column: Heading + Steps + Desktop Button (Hidden on Mobile) */}
          <div className="hidden lg:block space-y-10 lg:pt-4" id='WorkshopEnroll'>
            <div className="space-y-4">
              <p className="text-secondary-foreground font-bold text-xs uppercase tracking-widest">{sectionBadge}</p>
              <h2 className="heading-2 mb-2 text-secondary-foreground">
                {sectionHeading}
              </h2>
              <h3 className="text-white/40 text-base md:text-lg font-medium max-w-2xl">{sectionSubheading}</h3>
            </div>

            <div className="space-y-5">
              {registerSteps.map((step, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-secondary-foreground flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-white/60 text-[15px] font-medium leading-snug">{step.title}</p>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <Button
                onClick={onEnroll}
                variant="gradient"
                size="lg"
                className="w-full sm:w-auto min-w-[220px] font-bold py-7 text-base rounded-full hover:scale-[1.03] active:scale-95 transition-all duration-300 shadow-lg shadow-purple-500/10"

              >
                {ctaButtonText} — {priceDisplay}
                {/* {isFree ? ' Get Free Access' : `Enroll Now `} */}

                {/* <ArrowRight className="w-5 h-5" /> */}
              </Button>
            </div>
          </div>

          {/* Right Column: Pricing & Info Card */}
          <div className="relative w-full max-w-lg mx-auto lg:mx-0">
            {/* Background Glow */}
            <div className="absolute -inset-4 bg-secondary-foreground/10 blur-[60px] rounded-full opacity-30" />

            <div className="relative bg-[#09090b] border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">

              {/* Batch Banner */}
              <div className="bg-gradient-to-r from-secondary-foreground/20 to-purple-500/10 py-4 px-6 text-left lg:text-center border-b border-white/5">
                <span className="text-[10px] sm:text-xs font-black text-white/80 tracking-widest uppercase">
                  {seatsBannerText}
                </span>
              </div>

              <div className="p-7 sm:p-10 space-y-8">
                {/* Price Display */}
                <div className="flex flex-col items-center space-y-6">
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground text-2xl font-black line-through">{originalPriceDisplay}</span>
                    <span className="text-white text-2xl font-black">→</span>
                    <span className="text-secondary-foreground text-5xl font-black">{priceDisplay}</span>
                  </div>
                  <p className="text-white/40 text-[13px] font-medium">
                    Price goes back to {originalPriceDisplay} once this batch fills.
                  </p>
                </div>

                {/* Features Checklist */}
                <div className="space-y-4">
                  {features.map((item, i) => (
                    <div key={i} className="flex items-center gap-3.5">
                      <div className="w-5 h-5 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-green-500 stroke-[4]" />
                      </div>
                      <p className="text-white/80 text-[14px] sm:text-[15px] font-medium leading-tight">{item}</p>
                    </div>
                  ))}
                </div>

                {/* Countdown Timer */}
                <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-6 text-center space-y-4">
                  <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                    <span>⌛</span> OFFER CLOSES IN
                  </p>
                  {showCounter && targetDate && <CountdownTimer targetDate={targetDate} />}
                </div>

                {/* Seats Progress */}
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-white/40 text-[10px] font-bold uppercase tracking-wide">Seats taken this week</span>
                    <span className="text-secondary-foreground text-[10px] font-bold uppercase tracking-wider">Only {urgencyNumber} seats left</span>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-secondary-foreground to-purple-500 rounded-full"
                      style={{ width: '80%' }}
                    />
                  </div>
                </div>

                {/* Mobile-only section: Button + Registration Steps INSIDE the card */}
                <div className="lg:hidden space-y-8">
                  <Button
                    onClick={onEnroll}
                    variant="gradient"
                    size="lg"
                    className="w-full sm:w-auto min-w-[220px] font-bold py-7 text-base rounded-full hover:scale-[1.03] active:scale-95 transition-all duration-300 shadow-lg shadow-purple-500/10"

                  >
                    {ctaButtonText} — {priceDisplay}
                    {/* <ArrowRight className="w-5 h-5" /> */}
                  </Button>

                  {/* Steps moved inside the card for mobile */}
                  <div className="pt-8 border-t border-white/5 space-y-6">
                    {/* <h3 className="text-white/90 text-sm font-black uppercase tracking-[0.2em]">What happens after you register</h3> */}
                    <div className="space-y-5">
                      {registerSteps.map((step, i) => (
                        <div key={i} className="flex gap-4 items-start">
                          <div className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[9px] font-black text-secondary-foreground flex-shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <p className="text-white/60 text-[13px] font-medium leading-relaxed">{step.title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
