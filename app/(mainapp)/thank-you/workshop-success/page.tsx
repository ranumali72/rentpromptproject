"use client";

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AcademyNavbar from '@/components/academy/AcademyNavbar';
import AcademyFooter from '@/components/academy/AcademyFooter';
import Image from "next/image";
import { track } from "@/lib/analytics";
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
  giftUrl?: string;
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
  } catch { }
  return null;
};

const WorkshopSuccessPage = () => {
  const search = useSearchParams();
  const orderId = search.get('orderId');
  const tx = search.get('tx');
  const workshopIdParam = search.get('workshopId') || '';
  const workshopTitleParam = search.get('title') || '';
  const totalParam = search.get('total') || '';
  const startDateParam = search.get('startDate') || '';

  const [status, setStatus] = useState<'init' | 'verifying' | 'success' | 'error'>('init');
  const [message, setMessage] = useState<string>('');
  const [finalOrderId, setFinalOrderId] = useState<string | null>(orderId);
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [loadingWorkshop, setLoadingWorkshop] = useState<boolean>(true);
  const [hasVerified, setHasVerified] = useState<boolean>(false);
  const [hasTrackedPurchase, setHasTrackedPurchase] = useState<boolean>(false);

  // Auto-verify PhonePe if redirected with tx parameter
  useEffect(() => {
    const verifyPhonePe = async () => {
      // Only verify if we have tx parameter and haven't verified yet
      if (!tx || !orderId || hasVerified) return;

      try {
        setStatus('verifying');
        setHasVerified(true); // Mark as verified to prevent duplicate calls

        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/verify-workshop-phonepe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transactionId: tx, orderId }),
        });

        const data = await res.json();

        console.log('[Workshop PhonePe] Verification response:', data);

        if (!res.ok || !data.success) {
          setStatus('error');
          setMessage(data.error || data.message || 'Payment verification failed.');
          return;
        }

        // Check if payment was actually successful
        // Payment is successful if: isPaid is true AND status is 'completed'
        const isPaymentSuccessful = data.isPaid === true &&
          (data.status === 'completed' || data.status === 'paid');

        if (!isPaymentSuccessful) {
          setStatus('error');
          setMessage(data.message || `Payment status: ${data.status || 'unknown'}. Please contact support if amount was deducted.`);
          return;
        }

        // Payment verified successfully
        setFinalOrderId(data.orderId || orderId);
        setStatus('success');
        console.log('[Workshop PhonePe] Payment verified successfully!');
      } catch (e) {
        console.error('PhonePe verification error:', e);
        setStatus('error');
        setMessage('Payment verification failed. Please contact support.');
      }
    };
    verifyPhonePe();
  }, [tx, orderId, hasVerified]);

  // Mark success for free flow when orderId is present (no tx)
  useEffect(() => {
    if (!tx && status === 'init' && orderId) {
      setStatus('success');
      setFinalOrderId(orderId);
    }
  }, [tx, status, orderId]);

  // Fetch workshop details from workshopId parameter or orderId
  useEffect(() => {
    const fetchWorkshop = async () => {
      try {
        setLoadingWorkshop(true);
        let currentWorkshopId = workshopIdParam;

        // If workshopId is not in URL, try to get it from orderId
        if (!currentWorkshopId && orderId) {
          const orderUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshop-orders/${orderId}`;
          const orderRes = await fetch(orderUrl);
          if (orderRes.ok) {
            const orderData = await orderRes.json();
            const wId = typeof orderData.workshop === 'object' ? orderData.workshop.id : orderData.workshop;
            if (wId) currentWorkshopId = wId;
          }
        }

        // Get workshop from workshopId parameter
        if (currentWorkshopId) {
          const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/${currentWorkshopId}`;
          const response = await fetch(apiUrl);

          if (response.ok) {
            const data = await response.json();
            const workshopData = data.success ? data.data : data;

            if (workshopData && workshopData.id) {
              setWorkshop(workshopData);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching workshop:', error);
      } finally {
        setLoadingWorkshop(false);
      }
    };

    if (workshopIdParam || orderId) {
      fetchWorkshop();
    } else {
      setLoadingWorkshop(false);
    }
  }, [workshopIdParam, orderId]);

  const workshopTitle = useMemo(() => {
    return workshop?.title || workshopTitleParam || 'Workshop';
  }, [workshop, workshopTitleParam]);

  // Track Purchase Event — works for guests too (reads order from the URL).
  useEffect(() => {
    if (status === 'success' && !hasTrackedPurchase) {
      const value = totalParam ? parseFloat(totalParam) : ((workshop as any)?.pricing?.price || 0);

      // Central dispatcher → Meta Pixel Purchase (deduped vs the server CAPI via
      // eventId=order id) + GA4 purchase + PostHog PAYMENT_SUCCESS + Clarity/GTM.
      track(
        'PAYMENT_SUCCESS',
        {
          currency: 'INR',
          purchase_type: 'workshop',
          revenue: value,
          workshop_id: workshopIdParam || undefined,
          item_name: workshopTitle,
          order_id: finalOrderId || undefined,
        },
        { eventId: finalOrderId || undefined },
      );

      // Workshop-specific custom Pixel event (kept for existing Meta funnels).
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('trackCustom', 'WorkshopPurchaseSuccess', {
          content_name: workshopTitle,
          content_ids: workshopIdParam ? [workshopIdParam] : [],
          currency: 'INR',
          value: value,
          order_id: finalOrderId,
        });
      }
      setHasTrackedPurchase(true);
    }
  }, [status, hasTrackedPurchase, workshopTitle, workshopIdParam, totalParam, finalOrderId, workshop]);

  const workshopImage = useMemo(() => {
    return resolveWorkshopImageUrl(workshop);
  }, [workshop]);

  const info = useMemo(() => {
    if (status === 'error') return message || 'Something went wrong.';
    if (status === 'verifying') return 'Verifying your payment...';
    return message;
  }, [message, status]);

  const headerTitle = useMemo(() => {
    if (status === 'error') return 'Verification Failed';
    return '🎉 Enrollment Successful!';
  }, [status]);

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
          {/* Success/Error Icon & Title */}
          <div className="text-center space-y-3">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${status === 'error'
                ? 'bg-red-500/10 border-2 border-red-500/20'
                : status === 'verifying'
                  ? 'bg-yellow-500/10 border-2 border-yellow-500/20'
                  : 'bg-primary/10 border-2 border-primary/20'
              }`}>
              {status === 'error' ? (
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : status === 'verifying' ? (
                <svg className="w-8 h-8 text-yellow-500 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <h1 className={`text-2xl md:text-3xl font-bold ${status === 'error' ? 'text-red-600 dark:text-red-400' : 'text-secondary-foreground'
              }`}>
              {headerTitle}
            </h1>
            {status !== 'error' && (
              <p className="text-lg md:text-xl font-semibold text-primary max-w-2xl mx-auto">
                {workshopTitle}
              </p>
            )}
            <p className={`text-sm md:text-base max-w-2xl mx-auto ${status === 'error' ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'
              }`}>
              {info || "You're all set for this amazing workshop"}
            </p>
          </div>

          {/* Workshop Card - Only show if not error */}
          {status !== 'error' && (
            <div className="bg-card rounded-lg border border-border overflow-hidden">
              {/* Only show image if we have one from backend */}
              {workshopImage && (
                <div className="relative w-full h-40 sm:h-48 bg-muted">
                  <Image
                    src={workshopImage}
                    alt={workshopTitle}
                    className="w-full h-full object-cover"
                    width={1024}
                    height={1024}
                  />
                  <div className="absolute top-3 left-3">
                    <span className="inline-block bg-primary/90 backdrop-blur-sm text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                      Enrolled
                    </span>
                  </div>
                </div>
              )}

              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-secondary-foreground mb-2">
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

                    {finalOrderId && (
                      <div className="text-sm text-muted-foreground mt-2 space-y-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                          <span>Order ID:</span>
                          <span className="font-medium text-foreground break-all">{finalOrderId}</span>
                        </div>
                      </div>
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
                      <span>Confirmation email is sent to your registered email.</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-muted-foreground">
                      <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>The joining link will be sent 24 hours before the workshop.</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-muted-foreground">
                      <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>All further updates will be shared via email.</span>
                    </li>
                  </ul>
                </div>

                {/* Gift Available Section */}
                {workshop?.giftUrl && (
                  <div className="space-y-4 pt-5 pb-1 border-t border-border mt-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                      </svg>
                      <h3 className="text-sm font-bold text-foreground">Your Premium Free Gift</h3>
                    </div>
                    <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent p-4 rounded-xl border border-indigo-500/20">
                      <p className="text-sm text-foreground/80 mb-4">Thanks for enrolling! As promised, you can now access your complimentary product.</p>
                      <a
                        href={workshop.giftUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider text-xs rounded-lg transition-all shadow-lg shadow-indigo-500/20"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Access / Download Gift
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error Card - Show if payment failed */}
          {status === 'error' && (
            <div className="bg-card border-2 border-red-500/20 rounded-lg overflow-hidden">
              <div className="bg-gradient-to-r from-red-500/10 to-red-600/10 p-6 border-b border-red-500/20">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center">
                    <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2">
                      Payment Verification Failed
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {message || 'We could not verify your payment. This could be due to payment cancellation, network issues, or gateway timeout.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Possible Reasons */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    Possible Reasons
                  </h4>
                  <ul className="space-y-2">
                    {[
                      'Payment was cancelled or declined by bank',
                      'Network connection interrupted during payment',
                      'Payment gateway timeout or technical issue'
                    ].map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Next Steps */}
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    What You Should Do
                  </h4>
                  <ol className="space-y-3">
                    {[
                      'Check your bank account to see if the amount was deducted',
                      'If amount was deducted, contact support with your order ID below',
                      'If no amount was deducted, you can safely try enrolling again'
                    ].map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary font-semibold flex items-center justify-center text-xs">
                          {idx + 1}
                        </span>
                        <span className="pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Order ID Reference */}
                {finalOrderId && (
                  <div className="bg-muted/50 rounded-lg p-4 border border-border">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Reference Order ID</p>
                        <p className="text-sm font-mono text-foreground break-all">{finalOrderId}</p>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(finalOrderId);
                        }}
                        className="flex-shrink-0 p-2 hover:bg-muted rounded-md transition-colors"
                        title="Copy Order ID"
                      >
                        <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            {status === 'error' ? (
              <>
                <Link
                  href="https://discordapp.com/channels/1179720072370065428/1280188340108525661"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto sm:min-w-[200px] bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3.5 rounded-lg text-center text-sm font-semibold hover:from-red-700 hover:to-red-800 transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  Contact Support
                </Link>
                <Link
                  href="/ai-academy#workshops"
                  className="w-full sm:w-auto sm:min-w-[200px] bg-card hover:bg-muted text-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold transition-all border-2 border-border hover:border-primary/50"
                >
                  Try Again
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/ai-academy#workshops"
                  className="w-full sm:w-auto sm:min-w-[200px] bg-primary text-primary-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                >
                  Browse More Workshops
                </Link>
                <Link
                  href="/ai-academy"
                  className="w-full sm:w-auto sm:min-w-[200px] bg-card hover:bg-muted text-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold transition-all border-2 border-border hover:border-primary/50"
                >
                  Go to Home
                </Link>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Academy Footer */}
      <AcademyFooter />
    </div>
  );
};

export default WorkshopSuccessPage;
