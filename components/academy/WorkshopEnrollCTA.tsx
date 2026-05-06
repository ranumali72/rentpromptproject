'use client';

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Monitor } from 'lucide-react';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDuration(schedule: any): string {
  if (!schedule?.duration) return 'Duration TBA';
  const d = schedule.duration;
  if (d < 1) return `${Math.round(d * 60)} minutes`;
  if (d === 1) return '1 hour';
  if (d < 24) return `${d} hours`;
  const days = Math.round(d / 24);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

function formatDateTime(schedule: any): string {
  if (!schedule?.startDate) return 'Date TBA';
  const d = new Date(schedule.startDate);
  const day = d.toLocaleDateString('en-IN', { weekday: 'long' });
  const date = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' });
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day}: ${date} | ${time}`;
}

function formatPrice(pricing: any): string {
  const price = pricing?.price ?? 0;
  const symbol = (pricing?.currency || 'INR') === 'INR' ? '₹' : '$';
  if (price === 0) return 'FREE';
  return `${symbol}${price.toLocaleString('en-IN')}`;
}

function getLocation(workshop: any): string {
  const platform = workshop?.onlineDetails?.platform?.trim();
  if (workshop?.mode === 'online') return platform || 'RentPrompts Platform';
  if (workshop?.mode === 'offline' && workshop?.location?.city) return workshop.location.city;
  if (workshop?.mode === 'hybrid') return `${platform || 'RentPrompts Platform'} + Offline`;
  return workshop?.location?.country || platform || 'RentPrompts Platform';
}

// ─── Countdown ────────────────────────────────────────────────────────────────
const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const calc = () => {
      const diff = +new Date(targetDate) - +new Date();
      if (diff <= 0) { setTimeLeft(null); return; }
      setTimeLeft({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / 1000 / 60) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [targetDate]);

  if (!timeLeft) return null;

  const units = [
    { v: timeLeft.d, l: 'Days' },
    { v: timeLeft.h, l: 'Hrs' },
    { v: timeLeft.m, l: 'Mins' },
    { v: timeLeft.s, l: 'Secs' },
  ];

  return (
    <>
    {/* <div className="w-full text-center space-y-2 pb-4 border-b border-white/8"> */}
      {/* <p className="text-white/40 text-xs font-semibold uppercase tracking-widest">Workshop begins in</p> */}
      <div className="flex items-end justify-center gap-2 sm:gap-3">
        {units.map((u, i) => (
          <div key={u.l} className="flex items-end gap-2 sm:gap-3">
            <div className="flex flex-col items-center">
              <span className="text-white font-black text-3xl sm:text-4xl tabular-nums leading-none">
                {u.v.toString().padStart(2, '0')}
              </span>
              <span className="text-white/30 text-[10px] font-bold uppercase tracking-wider mt-1">{u.l}</span>
            </div>
            {i < 3 && <span className="text-white/20 font-black text-2xl mb-4">:</span>}
          </div>
        ))}
      </div>
    </>
  );
};

// ─── Props ────────────────────────────────────────────────────────────────────
export interface WorkshopEnrollCTAProps {
  workshop: any;
  isDownloadingBrochure?: boolean;
  onEnroll: () => void;
  onDownloadBrochure?: () => void;
  showCounter?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function WorkshopEnrollCTA({
  workshop,
  isDownloadingBrochure = false,
  onEnroll,
  onDownloadBrochure,
  showCounter = true,
}: WorkshopEnrollCTAProps) {
  const isFree = workshop?.pricing?.isFree || workshop?.pricing?.price === 0;
  const price = formatPrice(workshop?.pricing);
  const targetDate = workshop?.registrationDeadline || workshop?.schedule?.startDate;
  const dateTime = formatDateTime(workshop?.schedule);
  const duration = formatDuration(workshop?.schedule);
  const location = getLocation(workshop);
  const urgencyNumber = workshop?.urgencyNumber;
  const urgencyText = workshop?.urgencyText;
  const hasBrochure = !!workshop?.brochure;

  return (
    <div className="w-full mx-auto group relative p-12 md:p-16 rounded-[3.5rem] border border-input bg-background transition-all duration-500 shadow-2xl overflow-hidden">
      
      {/* Inner content */}
      <div className="flex flex-col items-center gap-12 text-center">

        {/* Countdown */}
        {showCounter && targetDate && <CountdownTimer targetDate={targetDate} />}

        {/* Meta row */}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-white/40 text-sm font-medium">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-400/80 flex-shrink-0" />
            <span>{dateTime}</span>
          </div>
          <span className="text-white/5 hidden sm:inline">|</span>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400/80 flex-shrink-0" />
            <span>{duration}</span>
          </div>
          <span className="text-white/5 hidden sm:inline">|</span>
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-purple-400/80 flex-shrink-0" />
            <span>{location}</span>
          </div>
        </div>

        {/* Buttons Row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5 w-full">
          <Button
            size="lg"
            variant="gradient"
            className="w-full sm:w-auto min-w-[220px] font-bold py-7 text-base rounded-full hover:scale-[1.03] active:scale-95 transition-all duration-300 shadow-lg shadow-purple-500/10"
            onClick={onEnroll}
          >
            {isFree ? 'Get Free Access' : `Enroll Now ${price}`}
          </Button>

          {hasBrochure && onDownloadBrochure && (
            <Button
              onClick={onDownloadBrochure}
              disabled={isDownloadingBrochure}
              variant="outline"
              className="w-full sm:w-auto min-w-[220px] font-bold py-7 text-base rounded-full border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:scale-[1.03] active:scale-95 transition-all duration-300"
            >
              {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
            </Button>
          )}
        </div>

        {/* Urgency */}
        {(urgencyNumber || urgencyText) && (
          <p className="text-white/40 text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em]">
            ⚡ {urgencyNumber ? `Only ${urgencyNumber} ` : ''}{urgencyText || 'Limited seats — hurry up'}
          </p>
        )}

      </div>
    </div>
  );
}
