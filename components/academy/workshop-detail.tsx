'use client';

import React, { useState, useEffect, useRef } from 'react';
import { SITE_STATS } from "@/lib/siteStats";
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
import VideoReelCarousel, { ACADEMY_CAROUSEL } from './VideoReelCarousel';
import { WorkshopWhatYouLearn } from './workshop-what-you-learn';
import WorkshopInstructor from './WorkshopInstructor';
import WorkshopEnrollCTA from './WorkshopEnrollCTA';
import WorkshopForWhom from './WorkshopForWhom';
import TestimonialsSection from './testimonials';
import WorkshopCTAWrapper from './WorkshopCTAWrapper';
import MoreWorkshops from './MoreWorkshops';
import Link from 'next/link';
import WorkshopHeroA from './WorkshopHeroA';
import WorkshopHeroB from './WorkshopHeroB';
import WorkshopHeroC from './WorkshopHeroC';
import WorkshopHeroD from './WorkshopHeroD';


// ─── Countdown Timer Component ──────────────────────────────────────────────
const CountdownTimer = ({ targetDate, workshop, compact = false }: { targetDate: string; workshop?: Workshop | null; compact?: boolean }) => {
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const start = workshop?.schedule?.startDate ? new Date(workshop.schedule.startDate).getTime() : 0;
      const deadline = workshop?.registrationDeadline ? new Date(workshop.registrationDeadline).getTime() : 0;

      const target = (deadline > 0 && deadline > now) ? deadline : (start > now ? start : new Date(targetDate).getTime());
      const difference = target - now;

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
              <div className="bg-white/5 rounded-lg w-9 h-8 flex items-center justify-center shadow-inner">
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
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [isDemoLoaded, setIsDemoLoaded] = useState(false);
  const [isUserInteracted, setIsUserInteracted] = useState(false);
  const demoVideoRef = useRef<HTMLVideoElement>(null);
  const demoContainerRef = useRef<HTMLDivElement>(null);
  const [isDemoFullscreen, setIsDemoFullscreen] = useState(false);

  useEffect(() => {
    const handleFS = () => {
      const v = demoVideoRef.current;
      const c = demoContainerRef.current;
      const isFS = document.fullscreenElement === c ||
        document.fullscreenElement === v ||
        (document as any).webkitFullscreenElement === c ||
        (document as any).webkitFullscreenElement === v;
      setIsDemoFullscreen(isFS);
    };
    document.addEventListener("fullscreenchange", handleFS);
    document.addEventListener("webkitfullscreenchange", handleFS);
    return () => {
      document.removeEventListener("fullscreenchange", handleFS);
      document.removeEventListener("webkitfullscreenchange", handleFS);
    };
  }, []);

  const toggleDemoFullscreen = () => {
    const c = demoContainerRef.current;
    if (!c) return;
    if (!document.fullscreenElement) {
      if (c.requestFullscreen) c.requestFullscreen();
      else if ((c as any).webkitRequestFullscreen) (c as any).webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  };
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);
  const [isDownloadingBrochure, setIsDownloadingBrochure] = useState(false);

  const demoVideo = (workshop as any)?.demoVideo;
  const demoVideoUrl = typeof demoVideo === 'object' && demoVideo?.url
    ? demoVideo.url
    : typeof demoVideo === 'string' ? demoVideo : null;

  // Sync Demo Video state: auto-mute + pause when video scrolls out of view
  useEffect(() => {
    const v = demoVideoRef.current;
    if (!v) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          v.muted = true;
          setIsDemoPlaying(false);
          v.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(v);
    return () => {
      observer.disconnect();
    };
  }, [isDemoLoaded]);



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

      const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public/by-slug/${params.slug}?t=${Date.now()}`;
      const response = await fetch(apiUrl, { cache: 'no-store' });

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
      <div className="min-h-screen">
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

  const formatOriginalPrice = () => {
    const originalPrice = workshop?.pricing?.originalPrice || 0;
    const currency = workshop?.pricing?.currency || 'INR';
    const symbol = currency === 'INR' ? '₹' : '$';

    if (!originalPrice) return '';
    return `${symbol}${originalPrice.toLocaleString('en-IN')}`;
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
    originalPrice: formatOriginalPrice(),
    discountPercent: (() => {
      const p = workshop?.pricing?.price || 0;
      const op = workshop?.pricing?.originalPrice || 0;
      if (!op || op <= p) return null;
      return Math.round(((op - p) / op) * 100);
    })(),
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
    mentors: (workshop as any)?.mentors || [],
    instructor: {
      name: (workshop as any)?.mentors?.[0]?.name || 'Expert Instructor',
      title: (workshop as any)?.mentors?.[0]?.credentials || 'Workshop Instructor',
      bio: (workshop as any)?.mentors?.[0]?.bio || '',
      credentials: (workshop as any)?.mentors?.[0]?.credentials || '',
      instructorOverview: (workshop as any)?.mentors?.[0]?.instructorOverview || '',
      image: (workshop as any)?.mentors?.[0]?.image
    }
  };

  const spotsLeft = (workshop as any)?.capacity?.spotsLeft ?? null;
  const isFree = workshop?.pricing?.isFree || workshop?.pricing?.price === 0;

  return (
    <>
      {/* ── HERO SECTION (variant-switched) ─────────────────────── */}
      <div className=''>
        {(() => {
          const heroProps = {
            workshop,
            workshopData,
            isFree,
            onEnroll: () => setIsModalOpen(true),
            thumbnailUrl: getImageUrl(),
            spotsLeft,
          };
          const variant = (workshop as any)?.heroVariant || 'centered-stack';
          if (variant === 'cta-first')    return <WorkshopHeroB {...heroProps} />;
          if (variant === 'split-layout') return <WorkshopHeroC {...heroProps} />;
          if (variant === 'video-first')  return <WorkshopHeroD {...heroProps} />;
          return <WorkshopHeroA {...heroProps} />;
        })()}
        <div className="hidden">
          {/* Background glow effects */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[600px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-500/5 blur-[100px] rounded-full pointer-events-none" />

          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-4 md:space-y-6  relative z-10  text-left sm:text-center ">

            {/* Top Badges */}
            <div className="flex flex-nowrap items-center justify-start sm:justify-center gap-1.5 sm:gap-3 animate-fade-in-up overflow-x-auto no-scrollbar">
              <div className="inline-flex items-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[12px] sm:text-[13px] font-black uppercase tracking-tight px-3 py-2 rounded-full backdrop-blur-sm shrink-0">
                Seats Filling Fast
              </div>
              <div className="inline-flex items-center bg-white/[0.03] border border-white/10 text-white/50 text-[12px] sm:text-[13px] font-black uppercase tracking-tight px-3 py-2 rounded-full backdrop-blur-sm shrink-0">
                {workshopData.dateTime}
              </div>
              <div className="inline-flex items-center bg-white/[0.03] border border-white/10 text-white/50 text-[12px] sm:text-[13px] font-black uppercase tracking-tight px-3 py-2 rounded-full backdrop-blur-sm shrink-0">
                {workshopData.duration}
              </div>
            </div>

            {/* Title */}
            {/* Never displayed (inside .hidden); not an <h1> so the hero's is the only one. */}
            <p
              className="heading-1 font-black text-white leading-[1.1] tracking-tight"
            >
              {workshopData.title}
            </p>

            {/* Subtitle / Short Description */}
            {/* <p className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed font-medium">
            {workshopData.subtitle}
          </p> */}
            {/* ── Demo Video Section ── */}
            <div className="lg:px-4 sm:px-6">
              {(() => {
                const demoVideo = (workshop as any)?.demoVideo;
                const demoVideoUrl = typeof demoVideo === 'object' && demoVideo?.url
                  ? demoVideo.url
                  : typeof demoVideo === 'string' ? demoVideo : null;

                return (
                  <div className="relative w-full max-w-2xl mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.6)] mt-2">
                    {demoVideoUrl ? (
                      <div
                        ref={demoContainerRef}
                        className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden group border border-white/10"
                        onMouseEnter={() => {
                          setIsDemoLoaded(true);
                        }}
                        onTouchStart={() => {
                          setIsDemoLoaded(true);
                        }}
                        onClick={(e) => {
                          if (!isDemoLoaded) {
                            setIsDemoLoaded(true);
                            setIsUserInteracted(true);
                            return;
                          }
                          // Fullscreen mode mein native controls handle karte hain
                          if (document.fullscreenElement) return;
                          const v = demoVideoRef.current;
                          if (!v) return;
                          // Bottom controls bar (~54px) pe click ignore karo
                          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                          const clickY = e.clientY - rect.top;
                          if (clickY > rect.height - 54) return;
                          if (v.paused) {
                            v.muted = false;
                            setIsUserInteracted(true);
                            v.play().catch(() => { });
                          } else {
                            v.pause();
                          }
                        }}
                      >
                        {isDemoLoaded && demoVideoUrl ? (
                          <video
                            ref={demoVideoRef}
                            src={demoVideoUrl}
                            controls
                            controlsList="nodownload"
                            preload="auto"
                            autoPlay
                            playsInline
                            muted={!isUserInteracted}
                            onPlay={() => setIsDemoPlaying(true)}
                            onPause={() => setIsDemoPlaying(false)}
                            className={`w-full h-full cursor-pointer ${isDemoFullscreen ? "object-contain bg-black" : "object-cover"
                              }`}
                            poster={getImageUrl()}
                          />
                        ) : (
                          <div className="absolute inset-0 w-full h-full">
                            <Image
                              src={getImageUrl()}
                              alt="Workshop preview poster"
                              fill
                              priority
                              sizes="(max-width: 768px) 100vw, 800px"
                              className="object-cover"
                            />
                          </div>
                        )}

                        <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 pointer-events-none z-10 ${!isDemoPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                          <div
                            className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-black/40 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-2xl cursor-pointer pointer-events-auto active:scale-95 transition-transform"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isDemoLoaded) {
                                setIsDemoLoaded(true);
                                setIsUserInteracted(true);
                                return;
                              }
                              const v = demoVideoRef.current;
                              if (!v) return;
                              if (v.paused) {
                                v.muted = false; // Unmute when user manually plays
                                setIsUserInteracted(true);
                                v.play().catch(() => { });
                              } else {
                                v.pause();
                              }
                            }}
                          >
                            {isDemoPlaying ? (
                              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 sm:w-6 sm:h-6">
                                <rect x="6" y="4" width="4" height="16" rx="1" />
                                <rect x="14" y="4" width="4" height="16" rx="1" />
                              </svg>
                            ) : (
                              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5 sm:ml-1">
                                <path d="M5 3l14 9-14 9V3z" />
                              </svg>
                            )}
                          </div>
                        </div>

                        <style jsx>{`
                        video::-webkit-media-controls-fullscreen-button {
                          display: flex !important;
                        }
                        video::-internal-media-controls-fullscreen-button {
                          display: flex !important;
                        }
                      `}</style>
                      </div>
                    ) : (
                      <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden group border border-white/10">
                        <div className="absolute inset-0 w-full h-full">
                          <Image
                            src={getImageUrl()}
                            alt="Workshop preview poster"
                            fill
                            priority
                            sizes="(max-width: 768px) 100vw, 800px"
                            className="object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Social Proof Section */}
            <div className="space-y-3">
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-white/60 text-[13px] sm:text-sm max-w-xl lg:mx-auto leading-relaxed">
                  {workshopData.subtitle}

                </p>
              </div>
            </div>

            {/* ── NEW TRUST & ENROLLMENT SECTION (Section 1 Ref) ── */}
            <div className="max-w-[1400px] mx-auto lg:px-4 sm:px-6">

              {/* Primary Action Button */}
              <div className="flex justify-center py-2">
                {/* <Button
                          size="lg"
                        variant="gradient"
                          className="w-full sm:w-auto min-w-[220px] font-bold py-7 text-base rounded-full hover:scale-[1.03] active:scale-95 transition-all duration-300 shadow-lg shadow-purple-500/10"
                          onClick={onEnroll}
                        >
                               <span className="text-lg sm:text-2xl tracking-tight">
                  Reserve My Seat — {isFree ? 'FREE' : `₹${workshopData.price}`} →
                </span>
                          {isFree ? 'Get Free Access' : `Enroll Now `}
                        </Button> */}
                <Link href="#WorkshopEnroll">
                  <Button
                    // onClick={() => setIsModalOpen(true)}
                    size="lg"
                    variant="gradient"
                    className="w-full sm:w-auto min-w-[220px] font-bold py-7 text-base rounded-full hover:scale-[1.03] active:scale-95 transition-all duration-300 shadow-lg shadow-purple-500/10"
                  >

                    <span className="text-lg sm:text-2xl tracking-tight">
                      {isFree ? 'Get Free Access' : `Enroll Now `}

                    </span>

                    {/* // </span> */}
                    {/* Subtle glow effect */}
                    {/* <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" /> */}
                  </Button>
                </Link>
              </div>

              {/* Pricing / Offer Bar */}
              {!isFree && (
                <div className="flex justify-center">
                  {/* <div className="inline-flex flex-col sm:flex-row items-center gap-3 sm:gap-4 bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-3 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                      {workshopData.originalPrice && (
                        <span className="text-white/30 line-through text-lg sm:text-xl font-medium">{workshopData.originalPrice}</span>
                      )}
                      {workshopData.originalPrice && <span className="text-white text-xl sm:text-2xl font-black">→</span>}
                      <span className="text-indigo-400 text-xl sm:text-2xl font-black">{workshopData.price}</span>
                    </div>
                    {workshopData.discountPercent && (
                      <div className="whitespace-nowrap bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[13px] sm:text-[14px] font-black uppercase tracking-widest px-4 py-2 rounded-lg">
                        {workshopData.discountPercent}% OFF · First Batch Only
                      </div>
                    )}
                  </div> */}
                </div>
              )}

              {/* Benefits Row */}
              {/* <div className="flex flex-nowrap items-center justify-start sm:justify-center gap-x-4 sm:gap-x-8 text-white/50 text-[12.5px] sm:text-base font-black py-3 sm:py-5 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-emerald-500">✓</span> No coding needed
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-emerald-500">✓</span> Deploy live
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-emerald-500">✓</span> Keep your product
                </div>
              </div> */}

              {/* Stats Row */}
              {/* <div className="flex flex-row items-stretch justify-center gap-2.5 sm:gap-6 max-w-4xl mx-auto w-full px-2 sm:px-0">
                {[
                  { val: SITE_STATS.members, label: "Builders in community" },
                  { val: SITE_STATS.paidOutUsd, label: "Paid out to creators" },
                  { val: "8K+", label: "Live AI apps built" }
                ].map((stat, i) => (
                  <div key={i} className="flex-1 bg-white/[0.03] border border-white/20 rounded-2xl sm:rounded-3xl p-4 sm:p-10 text-center hover:bg-white/[0.05] transition-colors group min-w-0">
                    <div className="text-[20px] sm:text-4xl font-black text-white mb-0.5 sm:mb-3 group-hover:scale-105 transition-transform duration-300 truncate">
                      {stat.val}
                    </div>
                    <div className="text-white/30 text-[11px] sm:text-base font-bold uppercase tracking-widest leading-tight line-clamp-2 h-7 sm:h-auto">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div> */}

            </div>

          </div>
        </div>

        {/* Enrollment Modal */}
        <EnrollModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          showCancelButton={false}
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
        <div className="min-h-screen space-y-12">
          <VideoReelCarousel
            reels={(workshop as any)?.videoReels?.length > 0 ? (workshop as any).videoReels : ACADEMY_CAROUSEL}
            badge={(workshop as any)?.videoReelSection?.badge}
            title={(workshop as any)?.videoReelSection?.heading}
            subtitle={(workshop as any)?.videoReelSection?.subtitle}
          />

          <div className=''>
            <WorkshopInstructor
              mentors={workshopData.mentors}
              workshopTitle={workshopData.title}
              sectionBadge={(workshop as any)?.instructorSection?.badge}
              sectionHeading={(workshop as any)?.instructorSection?.heading}
              sectionSubheading={(workshop as any)?.instructorSection?.subheading}
            />
          </div>

          {/* What You'll Learn */}
          <div className='max-w-[1400px] mx-auto px-4 sm:px-6 space-y-4 md:space-y-6'>
            <WorkshopWhatYouLearn
              items={(workshop as any)?.whatToExpect || []}
              sectionBadge={(workshop as any)?.curriculumSection?.badge}
              sectionHeading={(workshop as any)?.curriculumSection?.heading}
              sectionSubheading={(workshop as any)?.curriculumSection?.subheading}
            />
          </div>

          {/* Testimonials */}
          <TestimonialsSection
            items={(workshop as any)?.testimonials?.length > 0 ? (workshop as any).testimonials : undefined}
            sectionBadge={(workshop as any)?.testimonialsSection?.badge}
            sectionHeading={(workshop as any)?.testimonialsSection?.heading}
            sectionDescription={(workshop as any)?.testimonialsSection?.description}
            stats={(workshop as any)?.testimonialStats?.length > 0 ? (workshop as any).testimonialStats : undefined}
          />

          {/* Who Is This For */}
          <WorkshopForWhom
            items={(workshop as any)?.forWhom || []}
            requirements={(workshop as any)?.requirements || []}
            sectionBadge="Who It Is For"
            sectionHeading={(workshop as any)?.forWhomSection?.heading}
            sectionSubheading={(workshop as any)?.forWhomSection?.subheading}
            requirementsLabel={(workshop as any)?.forWhomSection?.requirementsLabel}
          />



          {/* Instructor */}
          {/* <div className=''>
            <WorkshopInstructor
              mentors={workshopData.mentors}
              workshopTitle={workshopData.title}
            />
          </div> */}

          {/* More Workshops section / Gift Section */}
          <MoreWorkshops
            currentWorkshopId={workshop.id}
            workshopTitle={workshop.title}
            limit={4}
            giftUrl={workshop.giftUrl}
            workshop={workshop}
          />

          {/* Enroll CTA */}
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
            <WorkshopEnrollCTA
              workshop={workshop}
              isDownloadingBrochure={isDownloadingBrochure}
              onEnroll={() => setIsModalOpen(true)}
              onDownloadBrochure={workshop?.brochure ? handleDownloadBrochure : undefined}
              showCounter={true}
            />
          </div>
        </div>

        {/* Sticky Bottom Bar */}
        <StickyEnrollBar
          title={workshopData.title}
          pricing={isFree ? { isFree: true } : (workshop.pricing as any)}
          spotsLeft={spotsLeft}
          targetDate={(workshop as any)?.registrationDeadline || workshop?.schedule?.startDate}
          brochureUrl={workshop?.brochure ? (workshop.brochure as Media).url : null}
          isDownloadingBrochure={isDownloadingBrochure}
          onEnroll={() => setIsModalOpen(true)}
          onDownloadBrochure={workshop?.brochure ? handleDownloadBrochure : undefined}
          urgencyNumber={(workshop as any)?.urgencyNumber}
          urgencyText={(workshop as any)?.urgencyText}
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

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-[60] transition-all duration-500 ease-in-out ${visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
        }`}
    >
      {/* Mobile Version: Only Button */}
      <div className="sm:hidden bg-[#0a0a0f]/95 backdrop-blur-3xl border-t border-white/10 px-4 py-4 flex justify-center">
        <Button
          variant="gradient"
          size="lg"
          onClick={onEnroll}
          className="w-full rounded-full py-6 font-black text-lg shadow-[0_20px_40px_rgba(139,92,246,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 border border-white/10"
        >
          {/* {isFree ? 'Enroll Now — FREE' : `Enroll Now — ₹${price?.toLocaleString('en-IN')}`} */}
          {isFree ? 'Enroll Now — FREE' : `Enroll Now `}
          {/* <span>Enroll Now</span> */}
        </Button>
      </div>

      {/* Desktop Version: Original Complex Bar */}
      <div className="hidden sm:block bg-[#0a0a0f]/95 backdrop-blur-3xl border-t border-white/10 shadow-[0_-20px_50px_rgba(0,0,0,0.9)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-10 py-3 sm:py-3.5">
          <div className="flex items-center justify-between gap-6">

            {/* Left Info */}
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-2 overflow-hidden">
                <h4 className="text-white font-black text-sm truncate tracking-tight uppercase">
                  {title}
                </h4>
                {price !== null && (
                  <div className="flex items-center gap-2">
                    <span className="text-white/20 text-xs">|</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-white font-black text-xs sm:text-base whitespace-nowrap">
                        {isFree ? 'FREE' : `₹${price.toLocaleString('en-IN')}`}
                      </span>
                      {originalPrice !== null && !isFree && originalPrice > price && (
                        <span className="text-muted-foreground line-through text-[10px] sm:text-xs font-medium">
                          ₹{originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1">
                <div className="flex items-center gap-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-purple-500">
                    <path d="M22 16.92V20a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3.09a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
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
              {/* {onDownloadBrochure && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDownloadBrochure}
                  disabled={isDownloadingBrochure}
                  className="hidden xl:flex font-semibold rounded-lg hover:scale-105 transition-all duration-300 border-white/10"
                >
                  {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                </Button>
              )} */}

              <Button
                variant="gradient"
                size="sm"
                onClick={onEnroll}
                className="font-black px-5 sm:px-8 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm shadow-xl shadow-purple-500/10 hover:scale-105 active:scale-95 transition-all whitespace-nowrap group overflow-hidden"
              >

                {isFree ? ' Get Free Access' : `Enroll Now `}
                <span className="relative z-10"></span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkshopDetail;

