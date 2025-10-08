'use client';

import React, { useEffect, useState } from "react";
import { WorkshopCard } from "./WorkshopCard";
import { Workshop } from "@/server/payload-types";
import { filterWorkshops, getWorkshopStatus } from "@/lib/academy-validation";

interface UpcomingWorkshopsProps {
  currentWorkshopSlug?: string;
  limit?: number;
}

const UpcomingWorkshops: React.FC<UpcomingWorkshopsProps> = ({ 
  currentWorkshopSlug,
  limit = 4 
}) => {
  const [upcomingWorkshops, setUpcomingWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUpcomingWorkshops = async () => {
      try {
        setLoading(true);
        
        // Fetch workshops using the correct endpoint
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/workshops?status=published&limit=${limit + 1}&depth=1`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch workshops');
        }
        
        const data = await response.json();
        // Handle response format according to API structure
        let workshops = [];
        if (data.docs && Array.isArray(data.docs)) {
          workshops = data.docs;
        } else {
          console.warn('Unexpected workshops API response format:', data);
        }
        
        // Filter workshops to only show those with open registration
        const openWorkshops = workshops.filter(workshop => {
          // Only show published workshops
          if (workshop.status !== 'published') return false;
          
          // Exclude current workshop if provided
          if (currentWorkshopSlug && workshop.slug === currentWorkshopSlug) return false;
          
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
        
        const upcoming = openWorkshops.slice(0, limit);
        
        setUpcomingWorkshops(upcoming as Workshop[]);
      } catch (err) {
        console.error('Error fetching upcoming workshops:', err);
        setError(err instanceof Error ? err.message : 'Failed to load upcoming workshops');
      } finally {
        setLoading(false);
      }
    };

    fetchUpcomingWorkshops();
  }, [currentWorkshopSlug, limit]);

  const count = upcomingWorkshops.length;
  const isSparse = count > 0 && count <= 2;

  if (loading) {
    return (
      <div className="py-16 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-8">
          <div className="text-center mb-12">
            <h2 className="heading-2 mb-4 text-secondary-foreground">
              Upcoming Workshops
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Don't miss out on these exciting upcoming learning opportunities
            </p>
          </div>
          
          {/* Loading Skeletons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="animate-pulse bg-card rounded-2xl h-80"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-8">
          <div className="text-center">
            <h2 className="heading-2 mb-4 text-secondary-foreground">
              Upcoming Workshops
            </h2>
            <p className="text-muted-foreground mb-4">Failed to load upcoming workshops</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (upcomingWorkshops.length === 0) {
    return (
      <div className="py-16 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-8">
          <div className="text-center">
            <h2 className="heading-2 mb-4 text-secondary-foreground">
              Upcoming Workshops
            </h2>
            <div className="bg-card border border-border rounded-xl p-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-xl font-semibold text-secondary-foreground mb-2">
                No Open Workshops Available
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                All workshops are either full, registration closed, or completed. New workshops with open registration are coming soon!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a 
                  href="/academy" 
                  className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Browse All Workshops
                </a>
                <a 
                  href="#newsletter" 
                  className="px-6 py-3 bg-muted text-muted-foreground border border-border rounded-lg hover:bg-muted/80 transition-colors"
                >
                  Subscribe for Updates
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 bg-muted/30">
      <div className="max-w-[1400px] mx-auto px-8">
        <div className="text-center mb-12">
          <h2 className="heading-2 mb-4 text-secondary-foreground">
            Upcoming Workshops
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Don't miss out on these exciting upcoming learning opportunities
          </p>
        </div>
        
        <div className={isSparse ? 'grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 place-items-stretch md:place-items-stretch' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'}>
          {upcomingWorkshops.map((workshop) => (
            <div key={workshop.id} className={isSparse ? 'md:col-span-1' : ''}>
              <WorkshopCard
                workshop={workshop}
                featured={workshop.isFeatured}
                size={isSparse ? 'large' : 'normal'}
              />
            </div>
          ))}
        </div>  
      </div>
    </div>
  );
};

export default UpcomingWorkshops;
