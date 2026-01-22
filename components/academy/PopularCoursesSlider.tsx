"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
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
  bannerImage?: string | { url?: string };
  thumbnail?: string | { url?: string };
  instructor?: { name?: string };
  isFeatured?: boolean;
  status?: string;
  createdAt?: string;
  type?: string[];
}

interface PopularCoursesSliderProps {
  excludeId?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  sectionClassName?: string;
  containerClassName?: string;
}

export default function PopularCoursesSlider({
  excludeId,
  title,
  subtitle,
  sectionClassName = "bg-background pt-4 pb-16 sm:pt-8 sm:pb-20 md:pt-8",
  containerClassName = "max-w-full mx-auto px-4 md:px-6 lg:px-6 space-y-4",
}: PopularCoursesSliderProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isClient, setIsClient] = useState<boolean>(false);

  useEffect(() => {
    setIsClient(true);

    let resizeTimer: NodeJS.Timeout;
    const checkMobile = () => {
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(() => {
        const newIsMobile = window.innerWidth < 768;

        if (newIsMobile !== isMobile) {
          setIsMobile(newIsMobile);
          setLoading(true);
          setTimeout(() => setLoading(false), 50);
        }
      }, 150);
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
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(await res.text());
        const response = await res.json();
        const coursesData: Course[] = response?.data || [];
        setCourses(coursesData);
      } catch (e) {
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPopular();
  }, []);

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
      return bd - ad;
    });
    return list;
  }, [courses]);

  const displayCourses = useMemo(() => {
    const list = excludeId ? sorted.filter((c) => c.id !== excludeId) : sorted;
    return list;
  }, [sorted, excludeId]);

  const { marqueeCourses, shouldAutoScroll } = useMemo(() => {
    if (displayCourses.length === 0)
      return { marqueeCourses: [] as Course[], shouldAutoScroll: false };

    if (displayCourses.length === 1) {
      return { marqueeCourses: displayCourses, shouldAutoScroll: false };
    }

    if (isMobile && displayCourses.length >= 2) {
      return {
        marqueeCourses: [...displayCourses, ...displayCourses],
        shouldAutoScroll: true,
      };
    }

    if (!isMobile && displayCourses.length >= 4) {
      return {
        marqueeCourses: [...displayCourses, ...displayCourses],
        shouldAutoScroll: true,
      };
    }

    return { marqueeCourses: displayCourses, shouldAutoScroll: false };
  }, [displayCourses, isMobile]);

  if (loading || marqueeCourses.length === 0) {
    return null;
  }

  if (!isClient) {
    return (
      <section className={sectionClassName}>
        <div className={containerClassName}>
          {title}
          {subtitle}
          <div className="w-full overflow-hidden py-2">
            <div className="flex gap-4 px-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex-none w-[280px] h-[400px] bg-muted/20 rounded-lg animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="courses" className={sectionClassName}>
      <div className={containerClassName}>
        {title}
        {subtitle}
        <div className="overflow-hidden transition-all duration-300">
          <HorizontalScrollContainer
            key={`slider-${isMobile ? "mobile" : "desktop"
              }-${shouldAutoScroll}`}
            className="py-2 px-2 sm:px-6 md:px-0"
            cardWidth={isMobile ? 280 : 320}
            gap={16}
            autoScroll={shouldAutoScroll}
            autoScrollSpeed={0.5}
            pauseOnHover
            showGradients={true}
            infiniteScroll={shouldAutoScroll}
          >
            {marqueeCourses.map((c, idx) => {
              let imageUrl = null;

              // Prioritize bannerImage as the card cover photo
              if (c.bannerImage) {
                if (typeof c.bannerImage === "string") {
                  imageUrl = c.bannerImage;
                } else if (typeof c.bannerImage === "object" && c.bannerImage.url) {
                  imageUrl = c.bannerImage.url;
                }
              }

              if (!imageUrl && c.thumbnail) {
                if (typeof c.thumbnail === "string") {
                  imageUrl = c.thumbnail;
                } else if (typeof c.thumbnail === "object" && c.thumbnail.url) {
                  imageUrl = c.thumbnail.url;
                }
              }

              if (!imageUrl && c.image) {
                if (typeof c.image === "string") {
                  imageUrl = c.image;
                } else if (typeof c.image === "object" && c.image.url) {
                  imageUrl = c.image.url;
                }
              }

              if (!imageUrl && c.attachment?.[0]) {
                const att = c.attachment[0];
                if (typeof att === "string") {
                  imageUrl = att;
                } else if (att && typeof att === "object") {
                  imageUrl = att.url || att?.image?.url || null;
                }
              }

              if (imageUrl && !imageUrl.startsWith("http")) {
                const serverUrl =
                  process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "";
                imageUrl = imageUrl.startsWith("/")
                  ? `${serverUrl}${imageUrl}`
                  : imageUrl;
              }

              const validUrls = imageUrl ? [imageUrl] : [];
              const courseTags = c.type || [];
              const categoryBadge =
                typeof courseTags === "string" && courseTags ? courseTags : courseTags.length > 0 ? courseTags[0] : "Course";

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
                    imageFillMode="blur"
                  />
                </div>
              );
            })}
          </HorizontalScrollContainer>
        </div>
      </div>
    </section>
  );
}
