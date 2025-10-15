
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, BookOpen, User } from "lucide-react";

interface Course {
  id: string;
  title: string;
  description?: string | any[];
  shortDescription?: string;
  cost: number;
  isFree?: boolean;
  level?: string;
  slug?: string;
  instructor?: {
    name: string;
    bio?: string;
    image?: string;
  };
  attachment?: any[];
  time?: string;
  type?: string[];
  isFeatured?: boolean;
  image?: string;
}

// Mock mentor avatars for: "Multiple mentors from Google, Adobe & more"
const MENTOR_AVATARS = [
  '/png/avatar/1.png',
  '/png/avatar/2.png',
  '/png/avatar/3.png',
  '/png/avatar/4.png',
];

const CourseSection = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      // New Next.js API endpoint; ask for featured first with fallback handled by API
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses?featured=true&limit=2&depth=0`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error (courses):', response.status, response.statusText, errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      // Prefer the new shape { success, courses: [...] }
      let coursesData: any[] = [];
      if (result && Array.isArray(result.courses)) coursesData = result.courses;
      else if (result && Array.isArray(result.docs)) coursesData = result.docs;
      else if (result && Array.isArray(result.data)) coursesData = result.data;
      else if (Array.isArray(result)) coursesData = result;
      else console.warn('Unexpected API response format:', result);
      // Ensure only two cards
      setCourses(coursesData.slice(0, 2));
      
    } catch (error) {
      console.error("Error fetching courses:", error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get description text
  const getDescriptionText = (description: string | any[] | undefined, maxLength: number = 200) => {
    if (!description) return "";
    
    // Handle Lexical/Slate rich text format
    if (typeof description === 'object' && description !== null) {
      try {
        // Check if it's a Lexical format with root.children
        if ((description as any).root?.children) {
          const children = (description as any).root.children;
          const text = children
            .map((node: any) => {
              if (node.children) {
                return node.children.map((child: any) => child.text || '').join('');
              }
              return node.text || '';
            })
            .join(' ')
            .trim();
          return text.slice(0, maxLength) + (text.length > maxLength ? '...' : '');
        }
        
        // Handle array format
        if (Array.isArray(description)) {
          const text = description
            .map(block => 
              block.children?.map((child: any) => child.text || '').join('') || ''
            )
            .join(' ')
            .trim();
          return text.slice(0, maxLength) + (text.length > maxLength ? '...' : '');
        }
      } catch (e) {
        console.error('Error parsing description:', e);
      }
    }
    
    if (typeof description === 'string') {
      return description.slice(0, maxLength) + (description.length > maxLength ? '...' : '');
    }
    
    return '';
  };

  // Helper function to format duration
  const formatDuration = (time?: string) => {
    if (!time) return 'Self-paced';
    
    // Basic formatting - you can enhance this based on your time format
    const hours = parseInt(time) || 0;
    if (hours === 0) return 'Self-paced';
    if (hours === 1) return '1 hour';
    return `${hours} hours`;
  };

  // Helper: robust image resolver (supports string or object from API)
  const getImageUrl = (course: Course) => {
    const srv = process.env.NEXT_PUBLIC_SERVER_URL || '';
    // helper to normalize url
    const normalize = (u: string) => {
      if (!u) return '';
      if (u.startsWith('http://') || u.startsWith('https://')) return u; // absolute
      if (u.startsWith('/')) return srv ? `${srv}${u}` : u; // relative path
      return u;
    };

    const img: any = (course as any).image;
    if (typeof img === 'string' && img) {
      const url = normalize(img);
      if (url) return url;
    }
    if (img && typeof img === 'object') {
      const url = normalize(img.url || '');
      if (url) return url;
    }
    // Use thumbnail if available
    const thumbnail: any = (course as any).thumbnail;
    if (thumbnail) {
      const url = normalize(thumbnail.url || thumbnail?.image?.url || '');
      if (url) return url;
    }
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/course_card-a7118f19d978.webp`;
  };

  // Long hero-style course card (workshop-style overlay for readability)
  const LongCourseCard = ({ course, priority = false }: { course: Course; priority?: boolean }) => {
    const imageUrl = getImageUrl(course);
    // Prefer shortDescription, fallback to description, limit to 150 chars
    const description = course.shortDescription 
      ? getDescriptionText(course.shortDescription, 150)
      : getDescriptionText(course.description, 150);
    const duration = formatDuration(course.time);

    return (
      <div className="group relative bg-card rounded-2xl md:rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border border-border">
        {/* Image Container with Dark Gradient Overlay */}
        <div className="relative overflow-hidden h-[20rem] sm:h-[24rem] md:h-[28rem]">
          <img
            src={imageUrl}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'low'}
            onError={(e) => { 
              (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/course_card-a7118f19d978.webp`;
            }}
          />

          {/* Dark gradient for readability, lighter to reveal more of the image */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 from-10% via-black/50 via-55% to-transparent" />

          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 md:top-4 md:left-4 flex items-center gap-2 z-10">
            {course.isFeatured && (
              <span className="px-2 py-0.5 md:px-2.5 md:py-1 bg-yellow-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm">
                Featured
              </span>
            )}
            <span className="px-2 py-0.5 md:px-2.5 md:py-1 bg-white/15 text-white text-xs font-semibold rounded-full backdrop-blur-sm flex items-center gap-1">
              <Clock className="w-3 h-3 md:w-4 md:h-4" /> {duration}
            </span>
          </div>

          {/* Bottom Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-10">
            <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground mb-2 sm:mb-3 md:mb-4 leading-tight line-clamp-2">{course.title}</h3>
            <p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-4 sm:mb-5 md:mb-6 line-clamp-2 md:line-clamp-3">{description}</p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2 sm:-space-x-3">
                  {MENTOR_AVATARS.slice(0,4).map((src, idx) => (
                    <img key={idx} src={src} alt="mentor" className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full border-2 border-white object-cover" />
                  ))}
                </div>
                <span className="text-xs sm:text-sm md:text-base text-white/85">Multiple mentors from Google, Adobe & more</span>
              </div>
              <Link
                href={`/ai-academy/course/${course.id}`}
                className="inline-flex items-center justify-center rounded-lg sm:rounded-xl bg-primary text-primary-foreground px-5 sm:px-6 md:px-8 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base font-semibold hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 gap-2 w-full sm:w-auto"
              >
                <span>View Course</span>
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <section id="courses" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">FIND YOUR NEXT BIG STEP</div>
          <h2 className="heading-2 mb-6 sm:mb-8 text-secondary-foreground">Explore Courses</h2>
          <div className="space-y-7 sm:space-y-9">
            {[0,1].map((i) => (
              <div key={i} className="rounded-2xl md:rounded-3xl border border-border bg-card overflow-hidden">
                <div className="h-[20rem] sm:h-[24rem] md:h-[28rem] bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="courses" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">FIND YOUR NEXT BIG STEP</div>
        <h2 className="heading-2 mb-6 sm:mb-8 text-secondary-foreground">Explore Courses</h2>

        {/* Render exactly two long cards (featured or recent handled by API) */}
        {courses.length > 0 ? (
          <div className="space-y-7 sm:space-y-9">
            {courses.slice(0, 2).map((c, idx) => (
              <LongCourseCard key={c.id} course={c} priority={idx === 0} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 sm:py-12">
            <h3 className="text-xl sm:text-2xl font-semibold mb-2 text-secondary-foreground">No courses available</h3>
            <p className="text-sm sm:text-base text-muted-foreground">Check back later for new courses!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default CourseSection;