'use client';

import React, { useEffect, useState } from "react";
import { WorkshopCard } from "./WorkshopCard";
import { Workshop } from "../../../server/payload-types";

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
        
        // Fetch workshops that are published and have future start dates
        const response = await fetch(`/api/workshops?status=published&limit=${limit + 1}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch workshops');
        }
        
        const data = await response.json();
        const workshops = data.docs || [];
        
        // Filter for upcoming workshops (future start date and open for registration)
        const now = new Date();
        const upcoming = workshops.filter((workshop: any) => {
          // Exclude current workshop if provided
          if (currentWorkshopSlug && workshop.slug === currentWorkshopSlug) {
            return false;
          }
          
          // Check if workshop is upcoming
          const startDate = new Date(workshop.schedule?.startDate);
          const registrationDeadline = workshop.registrationDeadline 
            ? new Date(workshop.registrationDeadline) 
            : startDate;
          
          // Workshop is upcoming if:
          // 1. Start date is in the future OR registration is still open
          // 2. Status allows registration
          const isUpcoming = (startDate > now || registrationDeadline > now) && 
                            workshop.registrationOpen !== false;
          
          return isUpcoming;
        }).slice(0, limit);
        
        setUpcomingWorkshops(upcoming);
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
        <div className="max-w-7xl mx-auto px-6 md:px-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-foreground">
              Upcoming Workshops
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Don&apos;t miss out on these exciting upcoming learning opportunities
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
        <div className="max-w-7xl mx-auto px-6 md:px-16">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-4 text-foreground">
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
        <div className="max-w-7xl mx-auto px-6 md:px-16">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-4 text-foreground">
              Upcoming Workshops
            </h2>
            <div className="bg-card border border-border rounded-xl p-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                No Upcoming Workshops
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                We&apos;re working on scheduling new workshops. Check back soon or subscribe to our newsletter to get notified!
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
      <div className="max-w-7xl mx-auto px-6 md:px-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 text-foreground">
            Upcoming Workshops
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Don&apos;t miss out on these exciting upcoming learning opportunities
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
