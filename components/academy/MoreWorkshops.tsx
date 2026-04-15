'use client';
import React, { useEffect, useState } from "react";
import { WorkshopCard } from "./WorkshopCard";
import { Workshop } from "@/server/payload-types";
import WorkshopQueryModal from "./WorkshopQueryModal";
import { ArrowRight } from "lucide-react";

interface MoreWorkshopsProps {
  currentWorkshopId?: string;
  limit?: number;
  workshopTitle?: string;
}

const MoreWorkshops: React.FC<MoreWorkshopsProps> = ({
  currentWorkshopId,
  limit = 4,
  workshopTitle = "Workshop"
}) => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);

  useEffect(() => {
    const fetchWorkshops = async () => {
      try {
        setLoading(true);

        // Use our custom public endpoint with filters
        // Backend now handles filtering - no client-side filtering needed
        const params = new URLSearchParams({
          status: 'published',
          upcoming: 'true',
          hasSpots: 'true',
          limit: limit.toString(),
        });

        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public?${params.toString()}`);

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

        // Only filter out current workshop (can't do this in backend)
        const otherWorkshops = workshops.filter(workshop => {
          if (currentWorkshopId && workshop.id === currentWorkshopId) {
            return false;
          }
          return true;
        });

        setWorkshops(otherWorkshops as Workshop[]);
      } catch (err) {
        // console.error('Error fetching other workshops:', err);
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
              <div className="flex justify-center">
                <a
                  href="/ai-academy"
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all text-sm sm:text-base font-semibold"
                >
                  Browse Academy
                </a>
              </div>
            </div>
            
            <button
              onClick={() => setIsQueryModalOpen(true)}
              className="mt-6 text-muted-foreground hover:text-secondary-foreground transition-all flex items-center gap-2 mx-auto text-sm sm:text-base font-medium group"
            >
              <span>Ask Your Workshop Doubts</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <WorkshopQueryModal
            isOpen={isQueryModalOpen}
            onClose={() => setIsQueryModalOpen(false)}
            workshop={{
              id: currentWorkshopId || "general",
              title: workshopTitle
            }}
          />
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

        {/* Added Query and Browse buttons at the bottom too */}
        <div className="mt-10 sm:mt-12 md:mt-16 flex flex-col items-center gap-4">
          <a
            href="/ai-academy"
            className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all text-sm sm:text-base font-semibold shadow-md hover:shadow-lg hover:scale-[1.02]"
          >
            Browse Academy
          </a>
          
          <button
            onClick={() => setIsQueryModalOpen(true)}
            className="text-muted-foreground hover:text-secondary-foreground transition-all flex items-center gap-2 text-sm sm:text-base font-medium group mt-2"
          >
            <span>Any Query</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      <WorkshopQueryModal
        isOpen={isQueryModalOpen}
        onClose={() => setIsQueryModalOpen(false)}
        workshop={{
          id: currentWorkshopId || "general",
          title: workshopTitle
        }}
      />
    </div>
  );
};

export default MoreWorkshops;
