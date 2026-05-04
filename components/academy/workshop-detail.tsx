'use client';

import React, { useState, useEffect } from 'react';
import { Workshop, Media } from '@/server/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Monitor, Globe, CheckCircle, Users, Award, BookOpen, Target, TrendingUp, Calendar, ArrowRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EnrollModal from './enroll-modal';
import Image from 'next/image';
import WorkshopQueryModal from './WorkshopQueryModal';
import { WorkshopOverview } from './workshop-overview';
import { WorkshopWhatYouLearn } from './workshop-what-you-learn';
import WorkshopPrerequisites from './WorkshopPrerequisites';
import WorkshopInstructor from './WorkshopInstructor';
import WorkshopEnrollCTA from './WorkshopEnrollCTA';
import WorkshopForWhom from './WorkshopForWhom';
// import TestimonialsSection from './testimonials';

// ─── Countdown Timer Component ──────────────────────────────────────────────
const CountdownTimer = ({ targetDate, compact = false }: { targetDate: string; compact?: boolean }) => {
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const difference = +new Date(targetDate) - +new Date();
      if (difference <= 0) {
        setTimeLeft(null);
        clearInterval(timer);
      } else {
        setTimeLeft({
          d: Math.floor(difference / (1000 * 60 * 60 * 24)),
          h: Math.floor((difference / (1000 * 60 * 60)) % 24),
          m: Math.floor((difference / 1000 / 60) % 60),
          s: Math.floor((difference / 1000) % 60),
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!timeLeft) return null;

  if (compact) {
    return (
      <div className="flex items-center gap-2 font-mono">
        {[
          { l: 'd', v: timeLeft.d },
          { l: 'h', v: timeLeft.h },
          { l: 'm', v: timeLeft.m },
          { l: 's', v: timeLeft.s },
        ].map((unit, i) => (
          <div key={unit.l} className="flex items-center">
            <span className="text-white font-black text-base sm:text-lg tabular-nums leading-none">
              {unit.v.toString().padStart(2, '0')}
            </span>
            <span className="text-white/40 text-[10px] sm:text-[11px] font-bold uppercase ml-0.5">{unit.l}</span>
            {i < 3 && <span className="text-purple-500/50 font-black text-sm sm:text-base mx-1 sm:mx-1.5">:</span>}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-2 shadow-xl">
      <div className="flex items-center gap-2 px-1">
        <span className="text-purple-400 text-lg font-black animate-pulse">⏳</span>
        <div className="flex flex-col">
          <span className="text-white/40 text-[8px] font-bold uppercase tracking-widest leading-none">Starting</span>
          <span className="text-white/80 text-[10px] font-black uppercase tracking-tight">Soon</span>
        </div>
      </div>
      
      <div className="w-px h-6 bg-white/10" />

      <div className="flex items-center gap-2">
        {[
          { l: 'Days', v: timeLeft.d },
          { l: 'Hrs', v: timeLeft.h },
          { l: 'Mins', v: timeLeft.m },
          { l: 'Secs', v: timeLeft.s },
        ].map((unit, i) => (
          <div key={unit.l} className="flex items-center gap-1.5">
            <div className="flex flex-col items-center">
              <div className="bg-white/10 border border-white/5 rounded-lg w-9 h-8 flex items-center justify-center shadow-inner">
                <span className="text-white font-mono font-black text-lg tabular-nums leading-none">
                  {unit.v.toString().padStart(2, '0')}
                </span>
              </div>
              <span className="text-white/30 text-[7px] font-black uppercase tracking-tighter mt-1">{unit.l}</span>
            </div>
            {i < 3 && <span className="text-purple-500/40 font-black text-sm mb-3.5">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

const WorkshopDetail = ({ params, initialWorkshop = null }: WorkshopDetailProps) => {
  const [workshop, setWorkshop] = useState<Workshop | null>(initialWorkshop);
  const [loading, setLoading] = useState(!initialWorkshop);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);
  const [isDownloadingBrochure, setIsDownloadingBrochure] = useState(false);

  useEffect(() => {
    // Inject static brand styles
    const styleId = 'workshop-brand-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.innerHTML = `
        /* Styles removed as per request for a cleaner look */
      `;
      document.head.appendChild(style);
    }

    // Only fetch if we don't have initial data or if the workshop slug changes
    if (!initialWorkshop || (workshop && workshop.slug !== params.slug)) {
      fetchWorkshopDetails();
    }
  }, [params.slug, initialWorkshop]);

  const fetchWorkshopDetails = async () => {
    try {
      setLoading(true);
      
      const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public/by-slug/${params.slug}`;
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch workshop: ${response.status}`);
      }
      
      const data = await response.json();
      const workshopData = data.success ? data.data : data;
      
      if (workshopData && workshopData.id) {
        setWorkshop(workshopData);
      } else {
        setWorkshop(null);
      }
    } catch (error) {
      // console.error('Error fetching workshop:', error);
      setWorkshop(null);
    } finally {
      setLoading(false);
    }
  };

  // Loading state - Enhanced skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Hero Section Skeleton */}
        <section className="relative pt-32 pb-16 px-4">
          <div className="max-w-[1400px] mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center gap-4 pt-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </div>
              <Skeleton className="w-full aspect-video rounded-2xl" />
            </div>
          </div>
        </section>

        {/* Details Section Skeleton */}
        <section className="py-16 px-4 bg-secondary/30">
          <div className="max-w-[1400px] mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-card rounded-2xl p-8 space-y-4">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="bg-card rounded-2xl p-8 space-y-4">
                  <Skeleton className="h-8 w-56" />
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Skeleton className="h-5 w-5 rounded-full" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-card rounded-2xl p-6 space-y-6">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-5 w-5 rounded-full" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // No workshop found
  if (!workshop) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Workshop Not Found</h1>
          <p className="text-muted-foreground">The workshop you're looking for doesn't exist.</p>
          <Button asChild>
            <a href="/ai-academy">Back to Academy</a>
          </Button>
        </div>
      </div>
    );
  }

  // Helper functions
  const getImageUrl = (): string => {
    const workshopWithImages = workshop as any;

    // 1. Check heroBackgroundImage first (for hero section)
    if (workshopWithImages?.heroBackgroundImage) {
      if (typeof workshopWithImages.heroBackgroundImage === 'object' && 'url' in workshopWithImages.heroBackgroundImage) {
        return workshopWithImages.heroBackgroundImage.url || '';
      }
      if (typeof workshopWithImages.heroBackgroundImage === 'string') {
        return workshopWithImages.heroBackgroundImage;
      }
    }

    // 2. Fallback to thumbnail if no heroBackgroundImage
    if (workshopWithImages?.thumbnail) {
      if (typeof workshopWithImages.thumbnail === 'object' && 'url' in workshopWithImages.thumbnail) {
        return workshopWithImages.thumbnail.url || '';
      }
    }

    // 3. Default fallback
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
  };

  const getDescriptionText = (description: string | any[] | any | undefined) => {
    if (!description) return 'Comprehensive workshop to advance your skills';
    
    // Handle Lexical editor format (root.children structure)
    if (typeof description === 'object' && description.root && description.root.children) {
      const text = description.root.children
        .map((block: any) => {
          if (block.children && Array.isArray(block.children)) {
            return block.children.map((child: any) => child.text || '').join('');
          }
          if (block.text) return block.text;
          return '';
        })
        .filter(Boolean)
        .join(' ');
      return text || 'Comprehensive workshop to advance your skills';
    }
    
    // Handle simple rich text array format
    if (Array.isArray(description)) {
      const text = description
        .map(block => {
          if (block.children && Array.isArray(block.children)) {
            return block.children.map((child: any) => child.text || '').join('');
          }
          if (block.text) return block.text;
          return '';
        })
        .filter(Boolean)
        .join(' ');
      return text || 'Comprehensive workshop to advance your skills';
    }
    
    if (typeof description === 'string') {
      return description;
    }
    
    // Handle object with text property
    if (typeof description === 'object' && (description as any).text) {
      return (description as any).text;
    }
    
    return 'Comprehensive workshop to advance your skills';
  };

  const formatDuration = (): string => {
    if (!workshop?.schedule?.duration) return 'Duration TBA';
    
    const duration = workshop.schedule.duration;
    if (duration < 1) {
      return `${Math.round(duration * 60)} minutes`;
    } else if (duration === 1) {
      return '1 hour';
    } else if (duration < 24) {
      return `${duration} hours`;
    } else {
      const days = Math.round(duration / 24);
      return `${days} ${days === 1 ? 'day' : 'days'}`;
    }
  };

  const formatDateTime = (): string => {
    if (!workshop?.schedule?.startDate) return 'Date TBA';
    
    const startDate = new Date(workshop.schedule.startDate);
    
    // Format: "14 April, 2:30 PM"
    const dateStr = startDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
    });
    
    const timeStr = startDate.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    
    return `${dateStr}, ${timeStr}`;
  };

  const formatPrice = () => {
    const price = workshop?.pricing?.price || 0;
    const currency = workshop?.pricing?.currency || 'INR';
    const symbol = currency === 'INR' ? '₹' : '$';
    
    if (price === 0) return 'FREE';
    return `${symbol}${price.toLocaleString('en-IN')}`;
  };

  const getLocationText = (): string => {
    const platform = (workshop as any)?.onlineDetails?.platform?.trim();
    if (workshop?.mode === 'online') return platform || 'RentPrompts Platform';
    if (workshop?.mode === 'offline' && workshop?.location?.city) {
      return workshop.location.city;
    }
    if (workshop?.mode === 'hybrid') return `${platform || 'RentPrompts Platform'} + Offline`;
    return workshop?.location?.country || platform || 'RentPrompts Platform';
  };

  const handleDownloadBrochure = async () => {
    if (isDownloadingBrochure) return;
    setIsDownloadingBrochure(true);

    try {
      const inlineUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/download-workshop-brochure/${workshop.id}?mode=inline`;
      const opened = window.open(inlineUrl, '_blank', 'noopener,noreferrer');

      if (!opened) {
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/download-workshop-brochure/${workshop.id}`, {
          method: 'GET',
        });

        if (!response.ok) {
          throw new Error('Failed to download brochure');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `${workshop.title.replace(/[^a-zA-Z0-9]/g, '_')}_Brochure.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      // console.error('Error downloading brochure:', error);
    } finally {
      setIsDownloadingBrochure(false);
    }
  };

  // Workshop data structure is available for rendering

  // Display count calculation
  const displayCount = workshop?.totalEnrollments ?? 0;

  // Merge workshop data with fallback data
  const workshopData = {
    title: workshop?.title || 'Workshop Title',
    subtitle: getDescriptionText(workshop?.shortDescription),
    description: workshop?.description || workshop?.shortDescription,
    duration: formatDuration(),
    dateTime: formatDateTime(),
    mode: workshop?.mode || 'Online',
    location: getLocationText(),
    price: formatPrice(),
    whatYouLearn: (workshop?.whatToExpect && Array.isArray(workshop.whatToExpect) 
      ? workshop.whatToExpect.map(item => {
          // Handle object with point property
          if (typeof item === 'object' && item !== null && 'point' in item) {
            return String(item.point || '');
          }
          // Handle string
          if (typeof item === 'string') {
            return item;
          }
          // Fallback
          return '';
        }).filter(Boolean)
      : [
          'Core concepts and fundamentals',
          'Practical hands-on experience', 
          'Industry best practices',
          'Real-world applications'
        ]
    ),
    prerequisites: (workshop?.prerequisites 
      ? (Array.isArray(workshop.prerequisites)
          ? workshop.prerequisites.map(item => {
              // Handle object with point property
              if (typeof item === 'object' && item !== null && 'point' in item) {
                return String(item.point || '');
              }
              // Handle string
              if (typeof item === 'string') {
                return item;
              }
              return '';
            }).filter(Boolean)
          : [String(workshop.prerequisites)]
        )
      : [
          'Basic understanding of the subject area',
          'Access to a computer and internet',
          'Willingness to learn and practice'
        ]
    ),
    instructor: {
      name: workshop?.instructor?.name || 'Expert Instructor',
      title: (workshop?.instructor as any)?.title || 'Workshop Instructor',
      bio: (workshop?.instructor as any)?.bio || '',
      credentials: (workshop?.instructor as any)?.credentials || '',
      instructorOverview: (workshop?.instructor as any)?.instructorOverview || '',
      image: workshop?.instructor?.image
    }
  };

  const spotsLeft = (workshop as any)?.capacity?.spotsLeft ?? null;
  const isFree = workshop?.pricing?.isFree || workshop?.pricing?.price === 0;

  return (
    <>
      {/* ── NEW HERO SECTION ─────────────────────────────────────── */}
      <div className="relative bg-[#09090b] overflow-hidden pt-24 sm:pt-28 pb-16 sm:pb-20">
        {/* Subtle purple glow background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-purple-600/8 blur-[140px] rounded-full pointer-events-none" />

        <div className="relative z-10 text-center space-y-5 sm:space-y-6">

          {/* Badge — full width, just px padding */}
          <div className="px-4 sm:px-6">
            <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/25 text-purple-400 text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] px-4 py-2 rounded-full">
              {workshopData.mode.toUpperCase()} · LIVE WORKSHOP
            </div>
          </div>

          {/* Title — full page width, no max-w constraint */}
          <h1
            className="font-black leading-[1.05] text-white px-4 sm:px-6"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.8rem)' }}
          >
            {workshopData.title}
          </h1>

          {/* Subtitle — full width with readable max-w */}
          <p className="text-white/60 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed px-4 sm:px-6">
            {workshopData.subtitle}
          </p>

          {/* ── Demo Video Player — centered ── */}
          <div className="px-4 sm:px-6">
            {(() => {
              const demoVideo = (workshop as any)?.demoVideo;
              const demoVideoUrl = typeof demoVideo === 'object' && demoVideo?.url
                ? demoVideo.url
                : typeof demoVideo === 'string' ? demoVideo : null;
              return demoVideoUrl ? (
                <div className="relative w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.6)] mt-2">
                  <video
                    src={demoVideoUrl}
                    controls
                    controlsList="nodownload"
                    className="w-full aspect-video bg-black"
                    poster={getImageUrl()}
                  />
                </div>
              ) : (
                <div className="relative w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-white/10 bg-white/5 aspect-video flex items-center justify-center mt-2">
                  <div className="text-center space-y-2 opacity-40">
                    <div className="text-4xl">🎬</div>
                    <p className="text-white text-sm font-medium">Demo video coming soon</p>
                    <p className="text-white/50 text-xs">Upload demo video in CMS admin</p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* ── CTA Section — centered ── */}
          <div className="px-4 sm:px-6">
            <WorkshopEnrollCTA
              workshop={workshop}
              isDownloadingBrochure={isDownloadingBrochure}
              onEnroll={() => setIsModalOpen(true)}
              onDownloadBrochure={workshop?.brochure ? handleDownloadBrochure : undefined}
            />
          </div>

        </div>
      </div>

      {/* ══ OLD HERO (Background Image) — Commented out, do NOT delete ══
      <div
        className="relative min-h-screen flex flex-col justify-end overflow-hidden"
        style={{
          backgroundImage: `url('${getImageUrl()}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <img src={getImageUrl()} alt="" className="hidden" onError={(e) => {
          const hero = (e.target as HTMLElement).closest('[data-hero]') as HTMLElement;
          if (hero) hero.style.backgroundImage = `url('${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp')`;
        }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-28 sm:top-32 left-0 right-0 z-10">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between">
            <div className="bg-black/70 backdrop-blur-md text-white text-xs sm:text-sm font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-white/15">
              {workshopData.mode.toUpperCase()} · WORKSHOP
            </div>
          </div>
        </div>
        ... [rest of old hero content omitted for brevity — see git history to restore] ...
      </div>
      ══════════════════════════════════════════════════════════ */}

      {/* ── Section 2: Who is this workshop for? ── */}
      <WorkshopForWhom
        items={(workshop as any)?.forWhom || []}
        personImage={(workshop as any)?.forWhomImage?.url}
        personName={workshop?.instructor?.name}
        personTitle={(workshop?.instructor as any)?.credentials}
      />

      {/* Enrollment Modal */}
      <EnrollModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        workshop={{
          id: workshop?.id || '',
          title: workshop?.title || '',
          pricing: workshop?.pricing,
          status: workshop?.status,
          registrationOpen: true // Will be calculated by the modal based on other factors
        }}
      />

      {/* Query Modal */}
      <WorkshopQueryModal
        isOpen={isQueryModalOpen}
        onClose={() => setIsQueryModalOpen(false)}
        workshop={{
          id: workshop?.id || '',
          title: workshop?.title || '',
        }}
      />

      {/* Workshop Details Section */}
      <div className="min-h-screen bg-background pb-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-16 md:py-20 space-y-8 sm:space-y-[73px] md:space-y-[105px]">
          
          {/* Program Overview */}
          <WorkshopOverview 
            workshop={workshop}
            overviewTitle={(workshop as any)?.overviewTitle}
            description={workshopData.description}
            duration={workshopData.duration}
            displayCount={displayCount}
            highlights={(workshop as any)?.overviewHighlights || []}
          />

        </div>
        <div className='max-w-[1400px] mx-auto px-4 sm:px-6 space-y-4 md:space-y-6 pt-10 lg:pt-14 lg:pb-3 '>
          {/* What You'll Learn */}
          <WorkshopWhatYouLearn items={(workshop as any)?.whatToExpect || []} />
        </div>
        <div className='max-w-[1400px] mx-auto px-4 sm:px-6 space-y-4 md:space-y-6 pt-10 lg:pt-14 lg:pb-3 '>
          {/* Prerequisites */}
          {/* New Horizontal Prerequisites Section */}
          <WorkshopPrerequisites prerequisites={workshopData.prerequisites} />
        </div>
           <div className='max-w-[1400px] mx-auto px-4 sm:px-6 space-y-4 md:space-y-6 pt-10 lg:pt-14 lg:pb-3 '>

          {/* Instructor */}
          <WorkshopInstructor
            instructor={workshopData.instructor as any}
            workshopTitle={workshopData.title}
          />
           </div>

          {/* Testimonials */}
          {/* <TestimonialsSection /> */}
      </div>

      {/* Sticky Bottom Bar */}
      <StickyEnrollBar
        title={workshopData.title}
        pricing={isFree ? { isFree: true } : workshop.pricing}
        spotsLeft={spotsLeft}
        targetDate={(workshop as any)?.registrationDeadline || workshop?.schedule?.startDate}
        brochureUrl={workshop?.brochure ? (workshop.brochure as Media).url : null}
        isDownloadingBrochure={isDownloadingBrochure}
        onEnroll={() => setIsModalOpen(true)}
        onDownloadBrochure={workshop?.brochure ? handleDownloadBrochure : undefined}
        urgencyNumber={(workshop as any)?.urgencyNumber}
        urgencyText={(workshop as any)?.urgencyText}
      />

           <div className="px-4 sm:px-6 py-10 sm:py-16 md:py-20">
            <WorkshopEnrollCTA
              workshop={workshop}
              isDownloadingBrochure={isDownloadingBrochure}
              onEnroll={() => setIsModalOpen(true)}
              onDownloadBrochure={workshop?.brochure ? handleDownloadBrochure : undefined}
            />
          </div>
    </>
  );
};

// ─── Sticky Enroll Bar ────────────────────────────────────────────────────────
interface StickyEnrollBarProps {
  title: string;
  pricing?: { price?: number; originalPrice?: number; isFree?: boolean; currency?: string } | null;
  spotsLeft?: number | null;
  targetDate?: string | null;
  brochureUrl?: string | null;
  isDownloadingBrochure?: boolean;
  onEnroll: () => void;
  onDownloadBrochure?: () => void;
  urgencyNumber?: number;
  urgencyText?: string;
}

function StickyEnrollBar({ 
  title, 
  pricing, 
  spotsLeft, 
  targetDate, 
  brochureUrl, 
  isDownloadingBrochure,
  onEnroll, 
  onDownloadBrochure,
  urgencyNumber,
  urgencyText
}: StickyEnrollBarProps) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const rawPrice = pricing?.price;
  const price = rawPrice !== undefined && rawPrice !== null && !isNaN(Number(rawPrice)) ? Number(rawPrice) : null;
  const isFree = pricing?.isFree || price === 0;
  
  const rawOriginal = (pricing as any)?.originalPrice;
  const originalPrice = rawOriginal !== undefined && rawOriginal !== null && !isNaN(Number(rawOriginal)) ? Number(rawOriginal) : null;

  const showSlots = spotsLeft !== null && spotsLeft !== undefined;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-[60] transition-all duration-500 ease-in-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
      }`}
    >
      <div className="bg-[#0a0a0f]/95 backdrop-blur-3xl border-t border-white/10 shadow-[0_-20px_50px_rgba(0,0,0,0.9)]">
        
        <div className="max-w-[1400px] mx-auto px-4 sm:px-10 py-3 sm:py-3.5">
           {/* Consolidated Single Row Layout */}
          <div className="flex items-center justify-between gap-6">
            
            {/* Left Info: Title, Price, and Urgency combined */}
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-2 overflow-hidden">
                <h4 className="text-white font-bold text-[10px] sm:text-sm truncate tracking-tight uppercase opacity-50">
                  {title}
                </h4>
                {price !== null && (
                  <>
                    <span className="text-white/20 text-xs hidden sm:block">|</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-white font-black text-xs sm:text-base whitespace-nowrap">
                        {isFree ? 'FREE' : `₹${price.toLocaleString('en-IN')}`}
                      </span>
                      {originalPrice !== null && !isFree && originalPrice > price && (
                        <span className="text-white/30 line-through text-[10px] sm:text-xs font-medium decoration-purple-500/50">
                          ₹{originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
              
              <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1">
                <div className="flex items-center gap-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-purple-500">
                    <path d="M22 16.92V20a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3.09a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <p className="text-white font-black text-[9px] sm:text-[11px] uppercase tracking-widest flex items-center gap-1.5">
                    {urgencyNumber ? (
                      <>
                        <span className="opacity-60">ONLY</span>
                        <span className="text-purple-400 font-extrabold text-xs sm:text-[14px] drop-shadow-[0_0_8px_rgba(168,85,247,0.4)]">{urgencyNumber}</span>
                        <span className="opacity-60">{urgencyText || "CALL SLOTS LEFT!"}</span>
                      </>
                    ) : (
                      <span className="opacity-80">{urgencyText || "Limited seat left, hurry up"}</span>
                    )}
                  </p>
                </div>
                {/* {targetDate && (
                  <>
                    {showSlots && <span className="text-white/20 text-xs text-[10px] hidden sm:inline">|</span>}
                    <div className="flex items-center gap-1.5">
                      <CountdownTimer targetDate={targetDate} compact={true} />
                    </div>
                  </>
                )} */}
              </div>
            </div>

            {/* Right CTAs */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              {onDownloadBrochure && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDownloadBrochure}
                  disabled={isDownloadingBrochure}
                  className="hidden xl:flex font-semibold rounded-lg hover:scale-105 transition-all duration-300 border-white/10"
                >
                  {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                </Button>
              )}

              <Button
                variant="gradient"
                size="sm"
                onClick={onEnroll}
                className="font-black px-5 sm:px-8 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm shadow-xl shadow-purple-500/10 hover:scale-105 active:scale-95 transition-all whitespace-nowrap group overflow-hidden"
              >
                <span className="relative z-10">{isFree ? 'Get Free' : 'Enroll Now'}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkshopDetail;

