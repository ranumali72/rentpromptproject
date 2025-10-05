"use client";

import { useState, useEffect } from "react";
import WorkshopDetail from "@/components/ui/academy/workshop-detail";
import WorkshopDetailsSection from "@/components/ui/academy/WorkshopDetailsSection";
import WorkshopReviews from "@/components/ui/academy/WorkshopReviews";
import UpcomingWorkshops from "@/components/ui/academy/UpcomingWorkshops";
import TestimonialsSection from "@/components/ui/academy/testimonials";
import AcademyNavbar from "@/components/ui/academy/AcademyNavbar";
import { Workshop } from "@/server/payload-types";

interface WorkshopPageProps {
  params: { slug: string };
}

export default function WorkshopPage({ params }: WorkshopPageProps) {
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkshop = async () => {
      try {
        setLoading(true);
        
        // Fetch the specific workshop by slug
        //const workshopResponse = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/workshop-detail?slug=${params.slug}`);
        const workshopResponse = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/workshop-details/${params.slug}`);
        console.log('workshopResponse', workshopResponse);
  
        if (!workshopResponse.ok) {
          throw new Error('Workshop not found');
        }
        
        const workshopData = await workshopResponse.json();
        setWorkshop(workshopData.workshop);
      } catch (err) {
        console.error('Error fetching workshop:', err);
        setError(err instanceof Error ? err.message : 'Failed to load workshop');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkshop();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-secondary-foreground bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <h1 className="text-xl font-semibold">Loading Workshop...</h1>
        </div>
      </div>
    );
  }

  if (error || !workshop) {
    return (
      <div className="min-h-screen flex items-center justify-center text-secondary-foreground bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Workshop Not Found</h1>
          <p className="text-muted-foreground">
            {error || 'The workshop you are looking for does not exist.'}
          </p>
          <a 
            href="/academy" 
            className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Academy
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Academy Navigation */}
      <AcademyNavbar />
      
      <div>
        {/* Workshop Hero */}
        <WorkshopDetail workshop={workshop} />

        {/* Workshop Details */}
        <WorkshopDetailsSection workshop={workshop} />

        {/* Workshop Reviews (only for completed workshops) */}
        <WorkshopReviews workshop={workshop} />

        {/* Upcoming Workshops */}
        <UpcomingWorkshops currentWorkshopSlug={workshop.slug} limit={4} />

        {/* Testimonials */}
        <div className="mt-20">
          <TestimonialsSection />
        </div>
      </div>
    </>
  );
}
