'use client';

import React, { useEffect, useState } from "react";
import { WorkshopCard } from "./WorkshopCard";
import { Workshop } from "@/server/payload-types";

interface WorkshopSectionProps {
  limit?: number;
  showFeaturedOnly?: boolean;
}
const WorkshopSection: React.FC<WorkshopSectionProps> = ({ 
  limit = 2, 
  showFeaturedOnly = false 
}) => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkshops = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          status: 'published',
          limit: limit.toString(),
          ...(showFeaturedOnly && { featured: 'true' }),
        });
        
        // Use our custom public endpoint with query parameters
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch workshops');
        }
        
        const data = await response.json();
        const allWorkshops = data.docs || data.data || [];
        
        // Filter workshops to only show those with open registration
        const openWorkshops = allWorkshops.filter(workshop => {
          // Only show published workshops
          if (workshop.status !== 'published') return false;
          
          // Check if registration is open (from API response or calculate based on dates)
          const now = new Date();
          const registrationDeadline = workshop.registrationDeadline 
            ? new Date(workshop.registrationDeadline) 
            : workshop.schedule?.startDate ? new Date(workshop.schedule.startDate) : null;
          
          // If we have explicit registrationOpen field, use it
          if (workshop.registrationOpen !== undefined) {
            return workshop.registrationOpen;
          }
          
          // Otherwise calculate based on dates and capacity
          const isBeforeDeadline = !registrationDeadline || now < registrationDeadline;
          const hasSpots = !workshop.capacity?.isFull;
          const isUpcoming = workshop.schedule?.startDate ? now < new Date(workshop.schedule.startDate) : true;
          
          return isBeforeDeadline && hasSpots && isUpcoming;
        });
        
        // Ensure we only show the specified limit
        setWorkshops(openWorkshops.slice(0, limit));
      } catch (err) {
        console.error('Error fetching workshops:', err);
        setError(err instanceof Error ? err.message : 'Failed to load workshops');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkshops();
  }, [limit, showFeaturedOnly]);

  if (loading) {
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
            Interactive AI sessions for hands-on tool mastery and applications.
          </div>
          
          {/* Loading Skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl min-h-[280px] sm:min-h-[320px] bg-muted"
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
              onClick={() => window.location.reload()} 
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
          
          {/* Empty State Card - Wide Layout */}
          <div className="card-border-enhanced bg-card rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-16 lg:p-20 text-center">
            <div className="mb-6 sm:mb-8">
              <div className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl mb-4 sm:mb-6 animate-bounce">🔥</div>
              <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-foreground mb-4 sm:mb-6">
                No Open Workshops Right Now
              </h3>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-6 sm:mb-8 md:mb-10 max-w-3xl mx-auto leading-relaxed px-4">
                All workshops are either full, registration closed, or completed. New workshops are coming soon!
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-4 sm:mb-6">
              <a 
                href="#newsletter"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#newsletter')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-5 bg-primary text-primary-foreground rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base md:text-lg hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span>Subscribe to Newsletter</span>
              </a>
              <a 
                href="/contact"
                className="px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-5 bg-muted text-foreground border-2 border-border rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base md:text-lg hover:bg-muted/80 transition-all duration-300 flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span>Request a Workshop</span>
              </a>
            </div>
            
            <p className="text-sm sm:text-base text-muted-foreground mt-6 sm:mt-8">
              Stay tuned for updates on upcoming workshops and events!
            </p>
          </div>
        </div>
      </section>
    );
  }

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
        
        {/* Workshop Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10">
          {workshops.map((workshop) => (
            <WorkshopCard 
              key={workshop.id} 
              workshop={workshop} 
              featured={workshop.isFeatured}
              size="large"
            />
          ))}
        </div>
      </div>
    </section>
  );
};
export default WorkshopSection;
