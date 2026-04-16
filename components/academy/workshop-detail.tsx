'use client';

import React, { useState, useEffect } from 'react';
import { Workshop, Media } from '@/server/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Monitor, Globe, CheckCircle, Users, Award, BookOpen, Target, TrendingUp, Calendar, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EnrollModal from './enroll-modal';
import Image from 'next/image';
import WorkshopQueryModal from './WorkshopQueryModal';

interface WorkshopDetailProps {
  params: {
    slug: string;
  };
  initialWorkshop?: Workshop | null;
}

const WorkshopDetail = ({ params, initialWorkshop = null }: WorkshopDetailProps) => {
  const [workshop, setWorkshop] = useState<Workshop | null>(initialWorkshop);
  const [loading, setLoading] = useState(!initialWorkshop);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);
  const [isDownloadingBrochure, setIsDownloadingBrochure] = useState(false);

  useEffect(() => {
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
    // Use thumbnail if available
    const workshopWithThumbnail = workshop as any;
    if (workshopWithThumbnail?.thumbnail) {
      if (typeof workshopWithThumbnail.thumbnail === 'object' && 'url' in workshopWithThumbnail.thumbnail) {
        return workshopWithThumbnail.thumbnail.url || '';
      }
    }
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

  // Merge workshop data with fallback data
  const workshopData = {
    title: workshop?.title || 'Workshop Title',
    subtitle: getDescriptionText(workshop?.shortDescription),
    description: getDescriptionText(workshop?.description) || getDescriptionText(workshop?.shortDescription),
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
      title: 'Workshop Instructor',
      experience: '',
      background: workshop?.instructor?.bio || 'Industry professional with proven track record',
      image: workshop?.instructor?.image
    }
  };

  return (
    <>
      {/* Hero Section */}
      <div className="bg-background flex items-center justify-center px-4 sm:px-6 py-24 md:py-32 pt-32 md:pt-40">
        <div className="w-[1400px] max-w-[95%] mx-auto text-center space-y-4 md:space-y-6">
          {/* Workshop Hero Image */}
          <div className="relative w-full h-48 sm:h-64 md:h-80 lg:h-96 rounded-2xl overflow-hidden shadow-2xl">
            <Image
    src={getImageUrl()}
    alt={workshopData.title}
    className="w-full h-full object-cover"
    fill
    onError={(e) => { 
      (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
    }}
  />
            {/* Gradient overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

            {/* Price/Free Badge */}
            <div className="absolute top-2 right-2 sm:top-4 sm:right-4">
              <div className="bg-green-500 text-white text-xs sm:text-sm font-bold px-2 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-lg">
                {workshopData.price}
              </div>
            </div>

            {/* Mode Badge */}
            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 flex gap-2">
              <div className="bg-black/80 backdrop-blur-sm text-white text-[10px] sm:text-xs font-semibold px-2 py-1 sm:px-3 sm:py-1.5 rounded-full border border-white/20 whitespace-nowrap">
                {workshopData.mode.toUpperCase()} • WORKSHOP
              </div>
            </div>
          </div>

          {/* Main Heading */}
          <div className="space-y-3 md:space-y-4 px-2">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-foreground leading-tight">
              {workshopData.title}
            </h1>
            <p className="text-muted-foreground text-base md:text-lg">{workshopData.subtitle}</p>
          </div>

          {/* Feature Icons */}
          <div className="flex flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 md:gap-8 lg:gap-12">
            <div className="flex items-center gap-2 text-secondary-foreground/90">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-foreground" />
              <span className="text-sm sm:text-base md:text-lg">{workshopData.duration}</span>
            </div>
            <div className="flex items-center gap-2 text-secondary-foreground/90">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-foreground" />
              <span className="text-sm sm:text-base md:text-lg">{workshopData.dateTime}</span>
            </div>
            <div className="flex items-center gap-2 text-secondary-foreground/90">
              <Monitor className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-foreground" />
              <span className="text-sm sm:text-base md:text-lg">{workshopData.mode}</span>
            </div>
            <div className="flex items-center gap-2 text-secondary-foreground/90">
              <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-foreground" />
              <span className="text-sm sm:text-base md:text-lg">{workshopData.location}</span>
            </div>
          </div>

          {/* CTA Buttons - Sticky on Mobile */}
          <div className="sticky bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border p-4 sm:relative sm:bg-transparent sm:backdrop-blur-none sm:border-0 sm:p-0 z-40">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center max-w-[1400px] mx-auto">
              <Button
                onClick={() => setIsModalOpen(true)}
                size="lg"
                className="px-6 py-3 sm:px-8 text-base sm:text-lg font-semibold w-full sm:w-auto"
              >
                Enroll Now
              </Button>
              
              {workshop?.brochure && (
                <Button
                  onClick={handleDownloadBrochure}
                  disabled={isDownloadingBrochure}
                  variant="outline"
                  size="lg"
                  className="px-6 py-3 sm:px-8 text-base sm:text-lg font-semibold w-full sm:w-auto"
                >
                  {isDownloadingBrochure ? 'Downloading...' : 'Download Brochure'}
                </Button>
              )}
            </div>
            
            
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
      <div className="min-h-screen bg-background">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-20 space-y-8 sm:space-y-12 md:space-y-20">
          
          {/* Program Overview */}
          <section className="text-left space-y-6 md:space-y-8">
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                </div>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground">Workshop Overview</h2>
              </div>
              <div className="w-16 md:w-20 h-1 bg-primary rounded-full"></div>
            </div>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-5xl leading-relaxed font-medium">{workshopData.description}</p>
          </section>

          {/* What You'll Learn */}
          <section className="space-y-6 md:space-y-10">
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                </div>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground">What You'll Learn</h2>
              </div>
              <div className="w-16 md:w-20 h-1 bg-green-500 rounded-full"></div>
            </div>

            <Card className="border-0 bg-gradient-to-br from-card/80 to-card/40 shadow-lg min-h-0">
              <CardContent className="p-6 md:p-10">
                <div className="grid md:grid-cols-2 gap-6 md:gap-8 lg:gap-x-20">
                  {workshopData.whatYouLearn.map((item, index) => (
                    <div key={index} className="flex items-start gap-3 md:gap-4 group">
                      <div className="w-6 h-6 md:w-8 md:h-8 bg-green-500/10 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/20 transition-colors">
                        <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                      </div>
                      <p className="text-muted-foreground leading-relaxed font-medium text-sm md:text-base lg:text-lg group-hover:text-foreground transition-colors">
                        {typeof item === 'string' ? item : String(item)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          <div className="grid lg:grid-cols-2 gap-12 md:gap-20">
            {/* Prerequisites */}
            <section className="space-y-6 md:space-y-8">
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-accent rounded-lg flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 md:w-8 md:h-8" viewBox="0 0 48 48" fill="none">
                      <path d="M8 40H40V12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M40 12L44 16M40 12L36 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M8 40V22" stroke="#D32F2F" strokeWidth="3" strokeLinecap="round"/>
                      <path d="M8 22L22 16L8 10V22Z" fill="#D32F2F" stroke="#D32F2F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-secondary-foreground">Prerequisites</h2>
                </div>
                <div className="w-12 md:w-16 h-1 bg-accent/80 rounded-full"></div>
              </div>

              <Card className="border-0 bg-card shadow-md min-h-0">
                <CardContent className="p-6 md:p-8">
                  <div className="space-y-4 md:space-y-6">
                    {workshopData.prerequisites.map((prereq, index) => (
                      <div key={index} className="flex items-start gap-3 md:gap-4 group">
                        <div className="w-6 h-6 md:w-8 md:h-8 bg-accent/80 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 48 48" fill="none">
                            <path d="M8 40H40V12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M40 12L44 16M40 12L36 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M8 40V22" stroke="#D32F2F" strokeWidth="3" strokeLinecap="round"/>
                            <path d="M8 22L22 16L8 10V22Z" fill="#D32F2F" stroke="#D32F2F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <p className="text-muted-foreground leading-relaxed font-medium text-sm md:text-base lg:text-lg group-hover:text-foreground transition-colors">
                          {typeof prereq === 'string' ? prereq : String(prereq)}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Instructor */}
            <section className="space-y-6 md:space-y-8">
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center">
                    <Users className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-secondary-foreground">Lead Instructor</h2>
                </div>
                <div className="w-12 md:w-16 h-1 bg-primary rounded-full"></div>
              </div>

              <Card className="border-0 bg-card shadow-lg hover:shadow-xl transition-shadow min-h-0">
                <CardContent className="p-6 md:p-8">
                  <div className="space-y-4 md:space-y-6">
                    <div className="flex items-start gap-4 md:gap-6">
                      {workshopData.instructor.image && typeof workshopData.instructor.image === 'object' && (workshopData.instructor.image as any).url ? (
                        <Image 
  src={(workshopData.instructor.image as any).url} 
  alt={workshopData.instructor.name}
  className="w-12 h-12 md:w-16 md:h-16 rounded-xl object-cover shadow-lg"
  width={64}
  height={64}
  onError={(e) => {
    (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
  }}
/>
                      ) : null}
                      <div className={`w-12 h-12 md:w-16 md:h-16 bg-accent/80 rounded-xl flex items-center justify-center shadow-lg ${workshopData.instructor.image && typeof workshopData.instructor.image === 'object' && (workshopData.instructor.image as any).url ? 'hidden' : ''}`}>
                        <Users className="w-6 h-6 md:w-8 md:h-8 text-secondary-foreground" />
                      </div>
                      <div className="space-y-1 md:space-y-2">
                        <h3 className="font-bold text-xl md:text-2xl text-secondary-foreground">{workshopData.instructor.name}</h3>
                        <p className="text-muted-foreground font-medium text-base md:text-lg">{workshopData.instructor.title}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {workshopData.instructor.experience && (
                        <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-lg">
                          <div className="w-6 h-6 md:w-8 md:h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <Award className="w-3 h-3 md:w-4 md:h-4 text-primary" />
                          </div>
                          <span className="text-muted-foreground font-medium text-sm md:text-base">{workshopData.instructor.experience}</span>
                        </div>
                      )}

                      <div className="flex items-start gap-3 md:gap-4 p-3 md:p-4 rounded-lg">
                        <div className="w-6 h-6 md:w-8 md:h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 48 48" fill="none">
                            <rect x="8" y="4" width="32" height="40" rx="4" stroke="currentColor" strokeWidth="3"/>
                            <path d="M16 12H32" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                            <path d="M14 22L18 26L26 18" stroke="#228B22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M30 22H36" stroke="#DDDDDD" strokeWidth="3" strokeLinecap="round"/>
                            <path d="M14 34L18 38L26 30" stroke="#228B22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M30 34H36" stroke="#DDDDDD" strokeWidth="3" strokeLinecap="round"/>
                          </svg>
                        </div>
                        <p className="text-muted-foreground leading-relaxed font-medium text-sm md:text-base">
                          {workshopData.instructor.background}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkshopDetail;
