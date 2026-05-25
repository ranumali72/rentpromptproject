
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, BookOpen, User } from "lucide-react";
import Image from "next/image";
interface Course {
  id: string;
  title: string;
  description?: string | any[];
  shortDescription?: string;
  cost: number;
  isFree?: boolean;
  thumbnail?: string | { url?: string };
  bannerImage?: string | { url?: string };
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

const CourseSection = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const fetched = useRef(false);

  useEffect(() => {
    setMounted(true);

    const el = sectionRef.current;
    if (!el) return;

    // Only fetch when section scrolls into view
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !fetched.current) {
          fetched.current = true;
          fetchCourses();
          observer.disconnect();
        }
      },
      { rootMargin: "300px" } // Pre-fetch 300px before scroll
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public?featured=true&limit=2`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      const coursesData: any[] = result?.data || [];
      setCourses(coursesData.slice(0, 2));

    } catch (error) {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const getDescriptionText = (description: string | any[] | undefined, maxLength: number = 200) => {
    if (!description) return "";

    if (typeof description === 'object' && description !== null) {
      try {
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
        return '';
      }
    }

    if (typeof description === 'string') {
      return description.slice(0, maxLength) + (description.length > maxLength ? '...' : '');
    }

    return '';
  };

  const formatDuration = (time?: string) => {
    if (!time) return 'Self-paced';
    // If it's just a number, assume hours (backward compatibility)
    if (!isNaN(Number(time))) {
      const hours = parseInt(time);
      if (hours === 0) return 'Self-paced';
      if (hours === 1) return '1 hour';
      return `${hours} hours`;
    }
    // Otherwise return the free text
    return time;
  };

  const getImageUrl = (course: Course) => {
    const srv = process.env.NEXT_PUBLIC_SERVER_URL || '';
    const normalize = (u: string) => {
      if (!u) return '';
      if (u.startsWith('http://') || u.startsWith('https://')) return u;
      if (u.startsWith('/')) return srv ? `${srv}${u}` : u;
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
    const thumbnail: any = (course as any).thumbnail;
    if (thumbnail) {
      const url = normalize(thumbnail.url || thumbnail?.image?.url || '');
      if (url) return url;
    }
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/card_bgggg-0054de2b8be6.webp`;
  };

  const LongCourseCard = ({ course, priority = false }: { course: Course; priority?: boolean }) => {
    const description = course.shortDescription
      ? getDescriptionText(course.shortDescription, 150)
      : getDescriptionText(course.description, 150);
    const duration = formatDuration(course.time);
    const defaultImage = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/card_bgggg-0054de2b8be6.webp`;
    const resolveCourseImageUrl = (course?: Course | null): string => {
      try {
        // Use thumbnail if available
        const bannerImage = (course as any)?.bannerImage;
        if (bannerImage) {
          if (typeof bannerImage === 'string') return bannerImage;
          if (typeof bannerImage === 'object' && bannerImage.url) return bannerImage.url as string;
        } else {
          return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/card_bgggg-0054de2b8be6.webp`;
        }

      } catch { }
      return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
    };
    return (
      <div className="group relative bg-card rounded-2xl md:rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border border-border">
        <div className="relative overflow-hidden h-[18rem] sm:h-[22rem] md:h-[26rem]">
          <Image
            src={resolveCourseImageUrl(course)}
            alt={course.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            priority={priority} // priority true → eager, false → lazy
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {/* Dark gradient for readability */}
          <Image
            src={resolveCourseImageUrl(course)}
            alt={course.title}
            fill
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading={priority ? 'eager' : 'lazy'}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 from-10% via-black/50 via-55% to-transparent" />

          <div className="absolute top-3 left-3 md:top-4 md:left-4 flex items-center gap-2 z-10">
            {course.isFeatured && (
              <div className="relative bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-white text-xs md:text-sm font-extrabold px-3 py-1 md:px-3.5 md:py-1.5 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
                FEATURED
                <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
              </div>
            )}
            <span className="px-2 py-0.5 md:px-2.5 md:py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full flex items-center gap-1">
              <Clock className="w-3 h-3 md:w-4 md:h-4" /> {duration}
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-4 md:p-5 lg:p-6">
            <div className="space-y-3 sm:space-y-3.5 md:space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 sm:gap-4">
                <div className="flex-1">
                  <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-secondary-foreground leading-tight line-clamp-2 mb-2 sm:mb-3">{course.title}</h3>
                  <p className="text-white/90 text-sm sm:text-base md:text-lg line-clamp-2 md:line-clamp-3">{description}</p>
                </div>
                <Link
                  href={`/ai-academy/course/${course.slug}`}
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
      </div>
    );
  };

  if (!mounted || loading) {
    return (
      <section ref={sectionRef} id="courses" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">FIND YOUR NEXT BIG STEP</div>
          <h2 className="heading-2 mb-6 sm:mb-8 text-secondary-foreground">Explore Courses</h2>
          <div className="space-y-7 sm:space-y-9">
            {[0, 1].map((i) => (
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
    <section ref={sectionRef} id="courses" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">FIND YOUR NEXT BIG STEP</div>
        <h2 className="heading-2 mb-6 sm:mb-8 text-secondary-foreground">Explore Courses</h2>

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