"use client";

import { useEffect, useMemo, useState } from "react";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";
import GlobalCard from "@/app/card";

interface Course {
  id: string;
  slug?: string;
  title: string;
  shortDescription?: string;
  cost: number;
  isFree?: boolean;
  level?: string;
  attachment?: any[];
  image?: string | { url?: string };
  thumbnail?: string | { url?: string };
  instructor?: { name?: string };
  isFeatured?: boolean;
  status?: string;
  createdAt?: string;
  type?: string[];
}

export default function PopularCoursesSlider({
  excludeId,
}: {
  excludeId?: string;
}) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isClient, setIsClient] = useState<boolean>(false);

  // Detect mobile screen size with debounce for smooth transitions
  useEffect(() => {
    setIsClient(true); // Mark as client-side rendered

    let resizeTimer: NodeJS.Timeout;
    const checkMobile = () => {
      // Clear previous timer
      clearTimeout(resizeTimer);

      // Debounce resize events for smooth transitions
      resizeTimer = setTimeout(() => {
        const newIsMobile = window.innerWidth < 768; // md breakpoint

        // If screen size category changed, force re-render to reset animations
        if (newIsMobile !== isMobile) {
          setIsMobile(newIsMobile);
          // Force re-mount of slider by toggling loading state briefly
          setLoading(true);
          setTimeout(() => setLoading(false), 50);
        }
      }, 150); // 150ms debounce
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", checkMobile);
    };
  }, [isMobile]);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        // Use our custom public endpoint which returns full objects with depth=2
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(await res.text());
        const response = await res.json();
        // Our custom endpoint returns { data: [...] } not { docs: [...] }
        const coursesData: Course[] = response?.data || [];
        setCourses(coursesData);
      } catch (e) {
        console.error("Error fetching popular courses:", e);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPopular();
  }, []);

  // Sort: Featured first, then Free, then Paid; newer first as tie-breaker
  const sorted = useMemo(() => {
    const list = [...courses];
    list.sort((a, b) => {
      const fa = a.isFeatured ? 0 : 1;
      const fb = b.isFeatured ? 0 : 1;
      if (fa !== fb) return fa - fb;
      const aa = a.isFree ? 0 : 1;
      const ab = b.isFree ? 0 : 1;
      if (aa !== ab) return aa - ab;
      const ad = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bd = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bd - ad; // newer first
    });
    return list;
  }, [courses]);

  // Exclude the current course (if provided)
  const displayCourses = useMemo(() => {
    const list = excludeId ? sorted.filter((c) => c.id !== excludeId) : sorted;
    return list;
  }, [sorted, excludeId]);

  // Prepare courses for display based on count and screen size
  const { marqueeCourses, shouldAutoScroll } = useMemo(() => {
    if (displayCourses.length === 0)
      return { marqueeCourses: [] as Course[], shouldAutoScroll: false };

    // If we have only 1 course, show it without auto-scroll
    if (displayCourses.length === 1) {
      return { marqueeCourses: displayCourses, shouldAutoScroll: false };
    }

    // Mobile: Enable auto-scroll for 2+ courses
    if (isMobile && displayCourses.length >= 2) {
      return {
        marqueeCourses: [...displayCourses, ...displayCourses],
        shouldAutoScroll: true,
      };
    }

    // Desktop: Only enable auto-scroll for 4+ courses
    if (!isMobile && displayCourses.length >= 4) {
      return {
        marqueeCourses: [...displayCourses, ...displayCourses],
        shouldAutoScroll: true,
      };
    }

    // Otherwise, show courses without auto-scroll (no duplication)
    return { marqueeCourses: displayCourses, shouldAutoScroll: false };
  }, [displayCourses, isMobile]);

  // Show loading state or hide if no courses
  if (loading || marqueeCourses.length === 0) {
    return null;
  }

  // Prevent hydration mismatch - wait for client-side render
  if (!isClient) {
    return (
      <div className="w-full overflow-hidden py-2">
        <div className="flex gap-4 px-4">
          {/* Skeleton loader */}
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex-none w-[280px] h-[400px] bg-muted/20 rounded-lg animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden transition-all duration-300">
      <HorizontalScrollContainer
        key={`slider-${isMobile ? "mobile" : "desktop"}-${shouldAutoScroll}`} // Force re-mount on mode change
        className="py-2 px-4 sm:px-6 md:px-0" // Add horizontal padding on mobile/tablet
        cardWidth={isMobile ? 280 : 320} // Responsive width based on screen size
        gap={16}
        autoScroll={shouldAutoScroll}
        autoScrollSpeed={0.5} // Slower speed for better mobile experience
        pauseOnHover
        showGradients={true} // Enable gradients for better visual feedback
        infiniteScroll={shouldAutoScroll} // Enable infinite scroll when auto-scrolling
      >
        {marqueeCourses.map((c, idx) => {
          // Process course images - prioritize thumbnail, then image, then attachment
          let imageUrl = null;

          // First try thumbnail (preferred for courses)
          if (c.thumbnail) {
            if (typeof c.thumbnail === "string") {
              imageUrl = c.thumbnail;
            } else if (typeof c.thumbnail === "object" && c.thumbnail.url) {
              imageUrl = c.thumbnail.url;
            }
          }

          // Fallback to course.image
          if (!imageUrl && c.image) {
            if (typeof c.image === "string") {
              imageUrl = c.image;
            } else if (typeof c.image === "object" && c.image.url) {
              imageUrl = c.image.url;
            }
          }

          // Fallback to attachment
          if (!imageUrl && c.attachment?.[0]) {
            const att = c.attachment[0];
            if (typeof att === "string") {
              imageUrl = att;
            } else if (att && typeof att === "object") {
              imageUrl = att.url || att?.image?.url || null;
            }
          }

          // Normalize URL if needed
          if (imageUrl && !imageUrl.startsWith("http")) {
            const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "";
            imageUrl = imageUrl.startsWith("/")
              ? `${serverUrl}${imageUrl}`
              : imageUrl;
          }

          const validUrls = imageUrl ? [imageUrl] : [];

          // Process tags from type field
          const courseTags = c.type || [];
          // Use first tag as category badge, or fallback to "Course"
          const categoryBadge =
            courseTags.length > 0 ? courseTags[0] : "Course";

          return (
            <div
              key={`${c.id}-${idx}`}
              className="flex-none horizontal-scroll-item"
              style={{
                width: isMobile ? "280px" : "320px",
                minWidth: isMobile ? "280px" : "320px",
                flexShrink: 0,
              }}
            >
              <GlobalCard
                id={c.id}
                isProd={false}
                // isWorkshop={true}
                rupee={true}
                name={c.title}
                description={c.shortDescription || ""}
                price={c.isFree ? 0 : c.cost}
                images={validUrls}
                isFeatured={c.isFeatured}
                href={`/ai-academy/course/${c.slug}`}
                creator={{
                  user_name: c.instructor?.name || "RentPrompts Academy",
                  id: "",
                }}
                createdAt={c.createdAt}
                showCostInfo={true}
                customButtonText="Buy"
                tags={courseTags}
                category={categoryBadge}
                className="h-full"
                productCard={true}
              />
            </div>
          );
        })}
      </HorizontalScrollContainer>
    </div>
  );
}
