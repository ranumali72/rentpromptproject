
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
      const response = await fetch('/api/courses?featured=true&limit=2');
      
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
  const getDescriptionText = (description: string | any[] | undefined) => {
    if (!description) return "";
    
    if (Array.isArray(description)) {
      return description
        .map(block => 
          block.children?.map((child: any) => child.text).join('') || ''
        )
        .join(' ')
        .slice(0, 200);
    }
    
    if (typeof description === 'string') {
      return description.slice(0, 200);
    }
    
    return description;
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
    const att0: any = course.attachment?.[0];
    if (att0) {
      const candidate = att0.url || att0?.image?.url || att0?.value?.url || '';
      const url = normalize(candidate);
      if (url) return url;
    }
    return '/placeholder.svg';
  };

  // Long hero-style course card (workshop-style overlay for readability)
  const LongCourseCard = ({ course, priority = false }: { course: Course; priority?: boolean }) => {
    const imageUrl = getImageUrl(course);
    const courseSlug = course.slug || course.id;
    const description = getDescriptionText(course.description);
    const duration = formatDuration(course.time);

    return (
      <div className="group relative bg-card rounded-2xl md:rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border border-border">
        {/* Image Container with Dark Gradient Overlay */}
        <div className="relative overflow-hidden h-[22rem] md:h-[28rem]">
          <img
            src={imageUrl}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'low'}
            onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
          />

          {/* Dark gradient for readability, lighter to reveal more of the image */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 from-10% via-black/50 via-55% to-transparent" />

          {/* Top Left Badges */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            {course.isFeatured && (
              <span className="px-2.5 py-1 bg-yellow-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm">
                Featured
              </span>
            )}
            <span className="px-2.5 py-1 bg-white/15 text-white text-xs font-semibold rounded-full backdrop-blur-sm flex items-center gap-1">
              <Clock className="w-4 h-4" /> {duration}
            </span>
          </div>

          {/* Bottom Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
            <h3 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight line-clamp-2">{course.title}</h3>
            <p className="text-white/90 md:text-xl text-base mb-6 line-clamp-3">{description}</p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-3">
                  {MENTOR_AVATARS.slice(0,4).map((src, idx) => (
                    <img key={idx} src={src} alt="mentor" className="w-9 h-9 rounded-full border-2 border-white object-cover" />
                  ))}
                </div>
                <span className="text-sm md:text-base text-white/85">Multiple mentors from Google, Adobe & more</span>
              </div>
              <Link
                href={`/academy/course/${courseSlug}`}
                className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-base font-semibold text-white hover:bg-primary/90"
              >
                Explore Courses
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <section className="w-full bg-transparent text-foreground pb-12">
        <div className="max-w-[1400px] mx-auto px-8">
          <div className="subheading-large mt-16 mb-2 tracking-wide uppercase">FIND YOUR NEXT BIG STEP</div>
          <h1 className="heading-1 mb-0">Explore Courses</h1>
          <div className="mt-8 space-y-6">
            {[0,1].map((i) => (
              <div key={i} className="rounded-2xl md:rounded-3xl border border-border bg-card overflow-hidden">
                <div className="h-[22rem] md:h-[28rem] bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full bg-transparent text-foreground pb-12">
      <div className="max-w-[1400px] mx-auto px-8">
        <div className="subheading-large mt-16 mb-2 tracking-wide uppercase">FIND YOUR NEXT BIG STEP</div>
        <h1 className="heading-1 mb-0">Explore Courses</h1>

        {/* Render exactly two long cards (featured or recent handled by API) */}
        {courses.length > 0 ? (
          <div className="mt-8 space-y-6">
            {courses.slice(0, 2).map((c, idx) => (
              <LongCourseCard key={c.id} course={c} priority={idx === 0} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-2xl font-semibold mb-2">No courses available</h3>
            <p className="text-muted-foreground">Check back later for new courses!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default CourseSection;