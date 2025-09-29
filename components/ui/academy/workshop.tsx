
'use client';

import React, { useEffect, useState } from "react";
import { WorkshopCard } from "./WorkshopCard";
import { Workshop } from "../../../server/payload-types";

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
        
      //const response = await fetch(`/api/workshops?${params}`);
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops?${params}`, {
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch workshops');
        }
        
        const data = await response.json();
        setWorkshops(data.docs || []);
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
      <section style={{ width: "100%", background: "transparent", color: "white", padding: "4rem 0 3rem 0" }}>
        <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 2rem" }}>
          <h2 className="heading-2" style={{ margin: 0, fontWeight: 700, fontFamily: "Gilroy, sans-serif", color: "hsl(var(--foreground))" }}>
            Workshops
          </h2>
          <div style={{ fontSize: "1.1rem", color: "#bdbdbd", margin: "0.5rem 0 2.5rem 0", fontWeight: 400 }}>
            Interactive AI sessions for hands-on tool mastery and applications.
          </div>
          
          {/* Loading Skeletons */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: "2.5rem" }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse"
                style={{
                  borderRadius: "1.25rem",
                  minHeight: "320px",
                  backgroundColor: "hsl(var(--muted))",
                }}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section style={{ width: "100%", background: "transparent", color: "white", padding: "4rem 0 3rem 0" }}>
        <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 2rem" }}>
          <h2 className="heading-2" style={{ margin: 0, fontWeight: 700, fontFamily: "Gilroy, sans-serif", color: "hsl(var(--foreground))" }}>
            Workshops
          </h2>
          <div style={{ fontSize: "1.1rem", color: "#bdbdbd", margin: "0.5rem 0 2.5rem 0", fontWeight: 400 }}>
            Interactive AI sessions for hands-on tool mastery and applications.
          </div>
          
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">Failed to load workshops</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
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
      <section style={{ width: "100%", background: "transparent", color: "white", padding: "4rem 0 3rem 0" }}>
        <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 2rem" }}>
          <h2 className="heading-2" style={{ margin: 0, fontWeight: 700, fontFamily: "Gilroy, sans-serif", color: "hsl(var(--foreground))" }}>
            Workshops
          </h2>
          <div style={{ fontSize: "1.1rem", color: "#bdbdbd", margin: "0.5rem 0 2.5rem 0", fontWeight: 400 }}>
            Interactive AI sessions for hands-on tool mastery and applications.
          </div>
          
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No workshops available at the moment</p>
            <p className="text-sm text-muted-foreground">Check back soon for upcoming workshops!</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section style={{ width: "100%", background: "transparent", color: "white", padding: "4rem 0 3rem 0" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 2rem" }}>
        <div style={{ marginBottom: "3.5rem" }}>
          <h2 className="heading-2" style={{ margin: 0, fontWeight: 700, fontFamily: "Gilroy, sans-serif", color: "hsl(var(--foreground))" }}>
            Workshops
          </h2>
          <div style={{ fontSize: "1.1rem", color: "#bdbdbd", margin: "0.5rem 0 2.5rem 0", fontWeight: 400 }}>
            Interactive AI sessions for hands-on tool mastery and applications.
          </div>
          
          {/* Workshop Grid */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", 
            gap: "2.5rem",
            marginBottom: "2.5rem"
          }}>
            {workshops.map((workshop) => (
              <WorkshopCard 
                key={workshop.id} 
                workshop={workshop} 
                featured={workshop.isFeatured}
                size="normal"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkshopSection;
