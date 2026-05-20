'use client';

import React, { useEffect, useState, useRef } from "react";
import { WorkshopCard } from "./WorkshopCard";
import { Workshop } from "@/server/payload-types";

interface WorkshopSectionProps {
  limit?: number;
  showFeaturedOnly?: boolean;
}
const WorkshopSection: React.FC<WorkshopSectionProps> = ({
  limit = 10,
  showFeaturedOnly = false
}) => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const fetched = useRef(false);

  const fetchWorkshops = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        status: 'published',
        upcoming: 'true',
        hasSpots: 'true',
        limit: limit.toString(),
        ...(showFeaturedOnly && { featured: 'true' }),
      });
      const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch workshops');
      const data = await response.json();
      setWorkshops(data.docs || data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load workshops');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);

    const el = sectionRef.current;
    if (!el) return;

    // Only fetch when section scrolls into view
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !fetched.current) {
          fetched.current = true;
          fetchWorkshops();
          observer.disconnect();
        }
      },
      { rootMargin: "300px" } // Pre-fetch 300px before scroll
    );

    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, showFeaturedOnly]);

  if (!mounted || loading) {
    return (
      <section ref={sectionRef} id="workshops" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            INTERACTIVE SESSIONS
          </div>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            Workshops / Events
          </h2>
          <div className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 font-normal">
            Interactive AI sessions for hands-on tool mastery and applications.
          </div>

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

  if (error) {
    return (
      <section id="workshops" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            INTERACTIVE SESSIONS
          </div>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            Workshops / Events
          </h2>
          <div className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 font-normal">
            Interactive AI sessions and events for hands-on tool mastery and collaboration.
          </div>

          <div className="text-center py-8 sm:py-12">
            <p className="text-sm sm:text-base text-muted-foreground mb-4">Failed to load workshops</p>
            <button
              onClick={() => fetchWorkshops()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm sm:text-base"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (workshops.length === 0) {
    return (
      <section id="workshops" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
            HANDS-ON LEARNING
          </div>
          <h2 className="heading-2 mb-2 text-secondary-foreground">
            Workshops
          </h2>
          <div className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 font-normal">
            Interactive AI sessions for hands-on tool mastery and applications.
          </div>

          {/* Empty State Card - Medium Layout */}
          <div className="card-border-enhanced bg-card rounded-xl sm:rounded-2xl p-8 sm:p-10 md:p-12 text-center max-w-3xl mx-auto">
            <div className="mb-6 sm:mb-8">
              <div className="text-5xl sm:text-6xl md:text-7xl mb-4 sm:mb-5 animate-bounce">🔥</div>
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-secondary-foreground mb-3 sm:mb-4">
                No Open Workshops Right Now
              </h3>
              <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 leading-relaxed max-w-2xl mx-auto">
                All workshops are currently full or completed. New sessions coming soon!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-4 sm:mb-5">
              <a
                href="#courses"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#courses')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 sm:px-8 py-3 sm:py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-sm sm:text-base hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span>Explore Workshops</span>
              </a>
              <a
                href="https://discord.gg/kPkYbzMvN3"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 sm:px-8 py-3 sm:py-4 bg-[#5865F2] text-white rounded-lg font-semibold text-sm sm:text-base hover:bg-[#4752C4] transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
                <span>Join Discord</span>
              </a>
            </div>

            <p className="text-sm sm:text-base text-muted-foreground">
              Explore our courses or join Discord to request workshops!
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="workshops" className="w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground text-xs sm:text-sm">
          HANDS-ON LEARNING
        </div>
        <h2 className="heading-2 mb-2 text-secondary-foreground">
          Workshops
        </h2>
        <div className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 font-normal">
          Interactive AI sessions for hands-on tool mastery and applications.
        </div>

        {/* Mobile: Vertical Stack */}
        <div className="flex flex-col gap-6 sm:hidden">
          {workshops.map((workshop) => (
            <div key={workshop.id} className="w-full">
              <WorkshopCard
                workshop={workshop}
                featured={workshop.isFeatured}
                size="large"
              />
            </div>
          ))}
        </div>

        {/* Tablet/Desktop: Horizontal Scroll with partial 3rd card */}
        <div className="hidden sm:flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-8 md:gap-10 pb-4 md:pb-8 pt-2 no-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {workshops.map((workshop) => (
            <div key={workshop.id} className="sm:w-[45vw] sm:min-w-[45vw] md:w-[42%] md:min-w-[42%] lg:w-[40%] lg:min-w-[40%] snap-start shrink-0">
              <WorkshopCard
                workshop={workshop}
                featured={workshop.isFeatured}
                size="large"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default WorkshopSection;
