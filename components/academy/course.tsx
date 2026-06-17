
'use client';

import React, { useState, useEffect, useRef } from 'react';
import CourseCard from './courseCard';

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
  createdAt?: string;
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
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public?featured=true&limit=10`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      const coursesData: any[] = result?.data || [];
      setCourses(coursesData);

    } catch (error) {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || loading) {
    return (
      <section ref={sectionRef} id="courses" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">FIND YOUR NEXT BIG STEP</div>
          <h2 className="heading-2 mb-6 sm:mb-8 text-secondary-foreground">Explore Courses</h2>

          {/* Loading Skeletons */}
          <div className="flex overflow-hidden gap-6 sm:gap-8 md:gap-10 pb-4 md:pb-8 pt-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl min-h-[280px] sm:min-h-[320px] bg-muted w-[85vw] min-w-[85vw] sm:w-[45vw] sm:min-w-[45vw] md:w-[42%] md:min-w-[42%] lg:w-[40%] lg:min-w-[40%] shrink-0"
              />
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
          <>
            {/* Mobile: Vertical Stack */}
            <div className="flex flex-col gap-6 sm:hidden">
              {courses.map((course) => (
                <div key={course.id} className="w-full">
                  <CourseCard
                    course={course}
                    featured={course.isFeatured}
                    size="large"
                  />
                </div>
              ))}
            </div>

            {/* Tablet/Desktop: Horizontal Scroll with partial 3rd card */}
            <div className="hidden sm:flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-8 md:gap-10 pb-4 md:pb-8 pt-2 no-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {courses.map((course) => (
                <div key={course.id} className="sm:w-[45vw] sm:min-w-[45vw] md:w-[42%] md:min-w-[42%] lg:w-[40%] lg:min-w-[40%] snap-start shrink-0">
                  <CourseCard
                    course={course}
                    featured={course.isFeatured}
                    size="large"
                  />
                </div>
              ))}
            </div>
          </>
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