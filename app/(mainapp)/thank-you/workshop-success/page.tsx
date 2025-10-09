"use client";

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AcademyNavbar from '@/components/academy/AcademyNavbar';
import AcademyFooter from '@/components/academy/AcademyFooter';

interface Workshop {
  id: string;
  title: string;
  attachment?: any[];
  image?: string;
  schedule?: {
    startDate: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
  };
}

// Resolve workshop image URL from backend data
const resolveWorkshopImageUrl = (workshop?: Workshop | null): string | null => {
  try {
    const first = (workshop as any)?.attachment?.[0];
    if (first) {
      if (typeof first === 'string') return first;
      if (typeof first === 'object') {
        if ((first as any).url) return (first as any).url as string;
        const img = (first as any).image;
        if (img && typeof img === 'object' && (img as any).url) return (img as any).url as string;
      }
    }
    if (typeof (workshop as any)?.image === 'string') return (workshop as any).image as string;
  } catch {}
  return null;
};

const WorkshopSuccessPage = () => {
  const search = useSearchParams();
  const orderId = search.get('orderId');
  const workshopIdParam = search.get('workshopId') || '';
  const workshopTitleParam = search.get('title') || '';
  const totalParam = search.get('total') || '';
  const startDateParam = search.get('startDate') || '';

  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [loadingWorkshop, setLoadingWorkshop] = useState<boolean>(true);

  // Fetch workshop details from order or workshopId
  useEffect(() => {
    const fetchWorkshop = async () => {
      try {
        // First try to get workshop from workshopId parameter
        if (workshopIdParam) {
          const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/workshops/${workshopIdParam}`;
          const response = await fetch(apiUrl);
          
          if (response.ok) {
            const data = await response.json();
            const workshopData = data.success ? data.data : data;
            
            if (workshopData && workshopData.id) {
              setWorkshop(workshopData);
              setLoadingWorkshop(false);
              return;
            }
          }
        }
        
        // If no workshopId or fetch failed, try to get workshop from order
        if (orderId) {
          const orderApiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/orders/${orderId}`;
          const orderResponse = await fetch(orderApiUrl);
          
          if (orderResponse.ok) {
            const orderData = await orderResponse.json();
            const workshopId = orderData.workshop?.id || orderData.workshop;
            
            if (workshopId) {
              const workshopApiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/workshops/${workshopId}`;
              const workshopResponse = await fetch(workshopApiUrl);
              
              if (workshopResponse.ok) {
                const workshopData = await workshopResponse.json();
                const workshop = workshopData.success ? workshopData.data : workshopData;
                
                if (workshop && workshop.id) {
                  setWorkshop(workshop);
                }
              }
            }
          }
        }
      } catch (error) {
        console.error('Error fetching workshop:', error);
      } finally {
        setLoadingWorkshop(false);
      }
    };
    
    fetchWorkshop();
  }, [workshopIdParam, orderId]);

  const workshopTitle = useMemo(() => {
    return workshop?.title || workshopTitleParam || 'Workshop';
  }, [workshop, workshopTitleParam]);

  const workshopImage = useMemo(() => {
    return resolveWorkshopImageUrl(workshop);
  }, [workshop]);

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Academy Navigation */}
      <AcademyNavbar />
      
      {/* Main Content */}
      <main className="pt-32 md:pt-40 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6 md:space-y-8">
          {/* Success Icon & Title */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              🎉 Enrollment Successful!
            </h1>
            <p className="text-lg md:text-xl font-semibold text-primary max-w-2xl mx-auto">
              {workshopTitle}
            </p>
            <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
              You&apos;re all set for this amazing workshop
            </p>
          </div>

          {/* Workshop Card */}
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            {/* Only show image if we have one from backend */}
            {workshopImage && (
              <div className="relative w-full h-40 sm:h-48 bg-muted">
                <img
                  src={workshopImage}
                  alt={workshopTitle}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span className="inline-block bg-primary/90 backdrop-blur-sm text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    Enrolled
                  </span>
                </div>
              </div>
            )}
            
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-foreground mb-2">
                    {workshopTitle}
                  </h2>
                  
                  {(workshop?.schedule?.startDate || startDateParam) && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{formatDate(workshop?.schedule?.startDate || startDateParam)}</span>
                    </div>
                  )}

                  {orderId && (
                    <p className="text-sm text-muted-foreground">
                      Order ID: <span className="font-medium text-foreground">{orderId}</span>
                    </p>
                  )}
                </div>

                {totalParam && (
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground mb-1">Amount Paid</p>
                    <p className="text-xl font-bold text-primary">₹{parseFloat(totalParam).toLocaleString('en-IN')}</p>
                  </div>
                )}
              </div>

              {/* Next Steps */}
              <div className="space-y-2 pt-2 border-t border-border">
                <h3 className="text-sm font-semibold text-foreground">What&apos;s Next?</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Confirmation email sent to your inbox</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Workshop materials will be shared soon</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Join link will arrive 24 hours before</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/academy#workshops"
              className="flex-1 bg-primary text-primary-foreground px-6 py-3 rounded-lg text-center text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Browse More Workshops
            </Link>
            <Link
              href="/academy"
              className="flex-1 bg-secondary text-secondary-foreground px-6 py-3 rounded-lg text-center text-sm font-semibold hover:bg-secondary/80 transition-colors border border-border"
            >
              Go to Home
            </Link>
          </div>
        </div>
      </main>

      {/* Academy Footer */}
      <AcademyFooter />
    </div>
  );
};

export default WorkshopSuccessPage;
