'use client';
import React, { useEffect, useState } from "react";
import { WorkshopCard } from "./WorkshopCard";
import { Workshop } from "@/server/payload-types";
import { filterWorkshops, getWorkshopStatus } from "@/lib/academy-validation";

interface MoreWorkshopsProps {
  currentWorkshopId?: string;
  limit?: number;
}

const MoreWorkshops: React.FC<MoreWorkshopsProps> = ({ 
  currentWorkshopId,
  limit = 4 
}) => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkshops = async () => {
      try {
        setLoading(true);
        
        // Use our custom public endpoint with filters
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public?status=published&limit=${limit + 1}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch workshops');
        }
        
        const data = await response.json();
        
        // Handle response format according to API structure
        let workshops = [];
        if (data.docs && Array.isArray(data.docs)) {
          workshops = data.docs;
        } else if (data.data && Array.isArray(data.data)) {
          workshops = data.data;
        }
        
        // Filter to show other published workshops (excluding current one)
        const otherWorkshops = workshops.filter(workshop => {
          // Only show published workshops
          if (workshop.status !== 'published') {
            return false;
          }
          
          // Exclude current workshop if provided (by ID)
          if (currentWorkshopId && workshop.id === currentWorkshopId) {
            return false;
          }
          
          return true;
        });
        
        // Sort by popularity (totalEnrollments) in descending order
        const sortedWorkshops = otherWorkshops.sort((a, b) => {
          const enrollmentsA = a.totalEnrollments || 0;
          const enrollmentsB = b.totalEnrollments || 0;
          return enrollmentsB - enrollmentsA;
        });
        
        // Get the top workshops based on limit
        const finalWorkshops = sortedWorkshops.slice(0, limit);
        
        setWorkshops(finalWorkshops as Workshop[]);
      } catch (err) {
        console.error('Error fetching other workshops:', err);
        setError(err instanceof Error ? err.message : 'Failed to load other workshops');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkshops();
  }, [currentWorkshopId, limit]);

  const count = workshops.length;
  const isSparse = count > 0 && count <= 2;

  if (loading) {
    return (
      <div className="py-8 sm:py-12 md:py-16 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
            <h2 className="heading-2 mb-3 sm:mb-4 text-secondary-foreground">
              More Workshops
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto px-4">
              Explore other workshops that might interest you
            </p>
          </div>
          
          {/* Loading Skeletons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="animate-pulse bg-card rounded-2xl h-72 sm:h-80"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 sm:py-12 md:py-16 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center">
            <h2 className="heading-2 mb-3 sm:mb-4 text-secondary-foreground">
              More Workshops
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mb-4">Failed to load workshops</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm sm:text-base"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (workshops.length === 0) {
    return (
      <div className="py-8 sm:py-12 md:py-16 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center">
            <h2 className="heading-2 mb-3 sm:mb-4 text-secondary-foreground">
              More Workshops
            </h2>
            <div className="bg-card border border-border rounded-xl p-6 sm:p-8 md:p-10 lg:p-12">
              <div className="text-4xl sm:text-5xl md:text-6xl mb-3 sm:mb-4">👨‍💻</div>
              <h3 className="text-lg sm:text-xl font-semibold text-secondary-foreground mb-2">
                We're Working On It!
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground mb-5 sm:mb-6 max-w-md mx-auto px-4">
                No other workshops are currently available. We're preparing exciting new workshops for you. Check back soon!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <a 
                  href="/ai-academy" 
                  className="px-5 sm:px-6 py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm sm:text-base"
                >
                  Browse Academy
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 md:py-16 bg-muted/30">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h2 className="heading-2 mb-3 sm:mb-4 text-secondary-foreground">
            More Workshops
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto px-4">
            Explore other workshops that might interest you
          </p>
        </div>
        
        <div className={isSparse ? 'grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10 place-items-stretch md:place-items-stretch' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6'}>
          {workshops.map((workshop) => (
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

export default MoreWorkshops;
