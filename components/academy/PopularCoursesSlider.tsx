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

export default function PopularCoursesSlider({ excludeId }: { excludeId?: string }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        // Fetch ALL approved courses with depth=1 to get image data
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses?where[status][equals]=approved&limit=100&depth=1`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        const docs: Course[] = data?.docs || [];
        setCourses(docs);
      } catch (e) {
        console.error('Error fetching popular courses:', e);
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
    const list = excludeId ? sorted.filter(c => c.id !== excludeId) : sorted;
    return list;
  }, [sorted, excludeId]);

  // Prepare courses for display based on count
  const { marqueeCourses, shouldAutoScroll } = useMemo(() => {
    if (displayCourses.length === 0) return { marqueeCourses: [] as Course[], shouldAutoScroll: false };
    
    // If we have 1-3 courses, show them without auto-scroll (no duplication)
    if (displayCourses.length <= 3) {
      return { marqueeCourses: displayCourses, shouldAutoScroll: false };
    }
    
    // If we have 4+ courses, duplicate for seamless infinite loop
    // This creates: 1,2,3...10, 1,2,3...10 pattern
    return { marqueeCourses: [...displayCourses, ...displayCourses], shouldAutoScroll: true };
  }, [displayCourses]);

  if (loading || marqueeCourses.length === 0) {
    return null;
  }

  return (
    <div className="w-full overflow-hidden">
      <HorizontalScrollContainer
        className="py-2 px-2 sm:px-0"
        cardWidth={300}
        gap={16}
        autoScroll={shouldAutoScroll}
        autoScrollSpeed={0.6}
        pauseOnHover
        showGradients={false}
      >
        {marqueeCourses.map((c, idx) => {
          // Process course images - prioritize thumbnail, then image, then attachment
          let imageUrl = null;
          
          // First try thumbnail (preferred for courses)
          if (c.thumbnail) {
            if (typeof c.thumbnail === 'string') {
              imageUrl = c.thumbnail;
            } else if (typeof c.thumbnail === 'object' && c.thumbnail.url) {
              imageUrl = c.thumbnail.url;
            }
          }
          
          // Fallback to course.image
          if (!imageUrl && c.image) {
            if (typeof c.image === 'string') {
              imageUrl = c.image;
            } else if (typeof c.image === 'object' && c.image.url) {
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
          if (imageUrl && !imageUrl.startsWith('http')) {
            const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || '';
            imageUrl = imageUrl.startsWith('/') ? `${serverUrl}${imageUrl}` : imageUrl;
          }
          
          const validUrls = imageUrl ? [imageUrl] : [];
          
          // Process tags from type field
          const courseTags = c.type || [];
          // Use first tag as category badge, or fallback to "Course"
          const categoryBadge = courseTags.length > 0 ? courseTags[0] : "Course";

          return (
            <div key={`${c.id}-${idx}`} className="flex-none w-[280px] min-w-[280px] sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item">
              <GlobalCard
                id={c.id}
                isProd={false}
                name={c.title}
                description={c.shortDescription || ""}
                price={c.isFree ? 0 : c.cost}
                images={validUrls}
                isFeatured={c.isFeatured}
                href={`/academy/course/${c.id}`}
                creator={{
                  user_name: c.instructor?.name || "RentPrompts Academy",
                  id: ""
                }}
                createdAt={c.createdAt}
                showCostInfo={true}
                customButtonText="Enroll"
                tags={courseTags}
                category={categoryBadge}
                className="h-full"
              />
            </div>
          );
        })}
      </HorizontalScrollContainer>
    </div>
  );
}
