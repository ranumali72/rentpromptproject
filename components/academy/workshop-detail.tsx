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
import TestimonialsSection from './testimonials';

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
      {/* Hero Section */}
      <div
        className="relative min-h-screen flex flex-col justify-end overflow-hidden"
        style={{
          backgroundImage: `url('${getImageUrl()}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Hidden img for onError fallback */}
        <img
          src={getImageUrl()}
          alt=""
          className="hidden"
          onError={(e) => {
            const hero = (e.target as HTMLElement).closest('[data-hero]') as HTMLElement;
            if (hero) {
              hero.style.backgroundImage = `url('${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp')`;
            }
          }}
        />

        {/* Dark gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent pointer-events-none" />

        {/* Top Badges - aligned with page content */}
        <div className="absolute top-28 sm:top-32 left-0 right-0 z-10">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between">
            <div className="bg-black/70 backdrop-blur-md text-white text-xs sm:text-sm font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-white/15">
              {workshopData.mode.toUpperCase()} · WORKSHOP
            </div>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 pb-14 sm:pb-18 md:pb-20 space-y-4 md:space-y-5">

          {/* Main Title */}
          <h1
            className="font-black leading-[1.08] tracking-tight"
            style={{
              fontSize: 'clamp(1.8rem, 4vw, 3.5rem)',
              background: 'linear-gradient(160deg, #ffffff 0%, #c4b5fd 40%, #a78bfa 70%, #7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {workshopData.title}
          </h1>

          {/* Subtitle */}
          <p className="text-white/70 text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed font-medium">
            {workshopData.subtitle}
          </p>

          {/* Stats Row - only show if something is available */}
          <div className="">
            {/* Rating REMOVED as per requirement */}

            {/* Students Enrolled - COMMENTED OUT, will show countdown instead */}
            {/* {displayCount > 0 && (
              <div className="flex flex-col gap-0.5">
                <p className="text-white font-black text-lg sm:text-xl">
                  {Number(displayCount).toLocaleString()}+
                </p>
                <p className="text-white/40 text-[10px] uppercase tracking-wider font-semibold">Students Enrolled</p>
              </div>
            )} */}

            {/* Certificate */}
            {(workshop as any)?.certificateProvided && (
              <div className="flex flex-col gap-0.5">
                <p className="text-white font-black text-lg sm:text-xl">Certificate</p>
                <p className="text-white/40 text-[10px] uppercase tracking-wider font-semibold">On Completion</p>
              </div>
            )}
          </div>

          {/* Meta row - date, duration, location */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-white/60 text-xs sm:text-sm pt-1">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span>{workshopData.duration}</span>
            </div>
            <div className="w-px h-3.5 bg-white/20" />
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              <span>{workshopData.dateTime}</span>
            </div>
            <div className="w-px h-3.5 bg-white/20 hidden sm:block" />
            <div className="flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-purple-400" />
              <span>{workshopData.mode}</span>
            </div>
            <div className="w-px h-3.5 bg-white/20 hidden sm:block" />
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-purple-400" />
              <span>{workshopData.location}</span>
            </div>
          </div>

          {/* Urgency Section: Small Countdown */}
          <div className="flex flex-wrap items-center gap-4 mt-6">
            {(() => {
              const target = (workshop as any)?.registrationDeadline || workshop?.schedule?.startDate;
              if (!target) return null;
              return <CountdownTimer targetDate={target} />;
            })()}
          </div>

          {/* CTA Group */}
          <div className="flex flex-col gap-4 pt-4">
            {/* Buttons Row - Tight left alignment */}
            <div className="flex flex-row items-center justify-start gap-3 sm:gap-4">
              <Button
                size="lg"
                          variant="gradient"
                          className="white font-semibold px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-xs sm:text-base md:text-lg flex-1 sm:flex-initial sm:min-w-[200px] hover:scale-105 transition-all duration-300"
                onClick={() => setIsModalOpen(true)}
                            // className="font-semibold px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-xs sm:text-base md:text-lg flex-1 sm:flex-initial sm:min-w-[200px] hover:scale-105 transition-all duration-300"
              
              >
                 {isFree ? 'Get Free' : (
                  <span className="flex items-center gap-2">
                    <span>Enroll Now</span>
                    <span className="opacity-90">→</span>
                    <span className="font-bold">{formatPrice()}</span>
                  </span>
                )}
              </Button>

              {workshop?.brochure && (
                <Button
                                              size="lg"
                            variant="outline"
                            className="font-semibold px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-xs sm:text-base md:text-lg flex-1 sm:flex-initial sm:min-w-[200px] hover:scale-105 transition-all duration-300"
                  onClick={handleDownloadBrochure}
                  disabled={isDownloadingBrochure}
                            // className="font-semibold px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-xs sm:text-base md:text-lg flex-1 sm:flex-initial sm:min-w-[200px] hover:scale-105 transition-all duration-300"
                  
                >
                  {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                </Button>
              )}
            </div>

            {/* Urgency Info Section (Below the buttons) */}
            {(() => {
              const urgencyNumber = (workshop as any)?.urgencyNumber;
              const urgencyText = (workshop as any)?.urgencyText;
              
              if (!urgencyNumber && !urgencyText) return null;

              return (
                <div className="flex items-center gap-1.5 pl-1 opacity-80 mt-1">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-purple-400"
                  >
                    <path
                      d="M22 16.92V20a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3.09a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p className="text-white font-black text-[11px] sm:text-xs uppercase tracking-widest flex items-center gap-1.5">
                    {urgencyNumber ? (
                      <>
                        <span className="opacity-70">ONLY</span>
                        <span className="text-purple-400 font-black text-sm sm:text-base drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">{urgencyNumber}</span>
                        <span className="opacity-70">{urgencyText || "Limited seat left, hurry up"}</span>
                      </>
                    ) : (
                      <span className="opacity-90">{urgencyText || "Limited seat left, hurry up"}</span>
                    )}
                  </p>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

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
          <TestimonialsSection />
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

