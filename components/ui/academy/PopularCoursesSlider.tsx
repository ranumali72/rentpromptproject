"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";

interface Course {
  id: string;
  slug?: string;
  title: string;
  shortDescription?: string;
  cost: number;
  isFree?: boolean;
  level?: string;
  attachment?: any[];
  instructor?: { name?: string };
  isFeatured?: boolean;
  status?: string;
  createdAt?: string;
}

const numberBadge = (index: number) => (
  <div className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center text-lg font-bold">
    {index + 1}
  </div>
);

export default function PopularCoursesSlider({ excludeId }: { excludeId?: string }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        // Fetch ALL approved courses (featured, free, paid)
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses?where[status][equals]=approved&limit=100&depth=1`;
        const res = await fetch(url as any);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        const docs: Course[] = data?.docs || [];
        setCourses(docs);
      } catch (e) {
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

  // Duplicate items for seamless marquee loop
  const marqueeCourses = useMemo(() => {
    if (displayCourses.length === 0) return [] as Course[];
    const minItems = 8;
    const base = displayCourses.length < minItems
      ? [...displayCourses, ...displayCourses].slice(0, Math.max(displayCourses.length, minItems))
      : displayCourses;
    return [...base, ...base];
  }, [displayCourses]);

  if (loading || marqueeCourses.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <HorizontalScrollContainer
        className="py-2"
        cardWidth={360}
        gap={16}
        autoScroll
        autoScrollSpeed={0.6}
        pauseOnHover
        showGradients={false}
      >
        {marqueeCourses.map((c, idx) => {
          const att = c.attachment?.[0];
          const img = typeof att === "string" ? att : att?.url || null;
          return (
            <Link
              key={`${c.id}-${idx}`}
              href={`/academy/course/${c.slug || c.id}`}
              className="group relative rounded-2xl overflow-hidden border border-white/10 bg-gray-900/60 flex-shrink-0 w-[260px] sm:w-[300px] lg:w-[360px]"
            >
              {numberBadge(idx % displayCourses.length)}
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt={c.title} className="w-full h-[260px] sm:h-[300px] lg:h-[360px] object-cover" />
              ) : (
                <div className="w-full h-[260px] sm:h-[300px] lg:h-[360px] flex items-center justify-center text-white/70 text-lg font-semibold">
                  {c.title}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/10" />
              <div className="absolute top-3 right-3 z-10 flex gap-2">
                {c.isFeatured && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-400 text-black">FEATURED</span>
                )}
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-500/20 text-green-400">
                  {(c.isFree || !c.cost || c.cost === 0) ? 'FREE' : `₹${c.cost}`}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 z-10">
                <h3 className="text-white font-semibold text-base md:text-lg line-clamp-2">{c.title}</h3>
                <p className="text-white/80 text-xs md:text-sm line-clamp-1">{c.instructor?.name || "RentPrompts Academy"}</p>
              </div>
            </Link>
          );
        })}
      </HorizontalScrollContainer>
    </div>
  );
}
