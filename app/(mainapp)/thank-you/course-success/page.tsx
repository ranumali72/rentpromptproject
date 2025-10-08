"use client";

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AcademyNavbar from '@/components/academy/AcademyNavbar';
import AcademyFooter from '@/components/academy/AcademyFooter';

interface Course {
  id: string;
  title: string;
  attachment?: any[];
  image?: string;
}


export default function CourseSuccessPage() {
  const search = useSearchParams();
  const orderId = search.get('orderId');
  const tx = search.get('tx');
  const prePdfUrl = search.get('pdfUrl');
  const courseTitleParam = search.get('title') || '';
  const courseIdParam = search.get('courseId') || '';

  const [status, setStatus] = useState<'init'|'verifying'|'success'|'error'>('init');
  const [message, setMessage] = useState<string>('');
  const [finalOrderId, setFinalOrderId] = useState<string | null>(orderId);
  const [pdfUrl, setPdfUrl] = useState<string | null>(prePdfUrl);
  const [countdown, setCountdown] = useState<number>(5);
  const [autoTrigger, setAutoTrigger] = useState<boolean>(false);
  const [course, setCourse] = useState<Course | null>(null);
  const [loadingCourse, setLoadingCourse] = useState<boolean>(!!courseIdParam);

  // Auto-verify PhonePe if redirected with tx (no order yet)
  useEffect(() => {
    const verifyPhonePe = async () => {
      if (!tx || !orderId || finalOrderId) return;
      try {
        setStatus('verifying');
        const res = await fetch(`/api/courses/verify-phonepe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transactionId: tx, orderId }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setStatus('error');
          setMessage(data.error || 'Payment verification failed.');
          return;
        }
        setFinalOrderId(data.orderId);
        if (data.pdfUrl) setPdfUrl(data.pdfUrl);
        setStatus('success');
      } catch (e) {
        setStatus('error');
        setMessage('Payment verification failed. Please contact support.');
      }
    };
    verifyPhonePe();
  }, [tx, orderId, finalOrderId]);

  // Fetch course details from backend if courseId is provided
  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseIdParam) {
        setLoadingCourse(false);
        return;
      }
      
      try {
        const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/${courseIdParam}`;
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch course: ${response.status}`);
        }
        
        const data = await response.json();
        const courseData = data.success ? data.data : data;
        
        if (courseData && courseData.id) {
          setCourse(courseData);
        }
      } catch (error) {
        console.error('Error fetching course:', error);
      } finally {
        setLoadingCourse(false);
      }
    };
    
    fetchCourse();
  }, [courseIdParam]);

  // Mark success for free flow when pdfUrl is already present (no tx)
  useEffect(() => {
    if (!tx && status === 'init' && (pdfUrl || prePdfUrl)) {
      setStatus('success');
    }
  }, [tx, status, pdfUrl, prePdfUrl]);

  const triggerDownload = () => {
    if (!pdfUrl) return;
    try {
      // Try to fetch and download as blob (most reliable without user gesture)
      fetch(pdfUrl, { method: 'GET' })
        .then(async (res) => {
          if (!res.ok) throw new Error('Fetch failed');
          const blob = await res.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = '';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => window.URL.revokeObjectURL(url), 2000);
        })
        .catch(() => {
          // Fallback to opening in a new tab
          try {
            window.open(pdfUrl!, '_blank', 'noopener,noreferrer');
          } catch {}
        });
    } catch {}
  };

  // Countdown and auto-download after success (stay on page)
  useEffect(() => {
    if (status !== 'success' || !pdfUrl || autoTrigger) return;
    setAutoTrigger(true);
    setCountdown(5);
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          triggerDownload();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [status, pdfUrl, autoTrigger]);

  const info = useMemo(() => {
    if (status === 'error') return message || 'Something went wrong.';
    if (status === 'verifying') return 'Verifying your payment...';
    return 'Your enrollment is confirmed. We have emailed you the course PDF.';
  }, [status, message]);

  const headerTitle = useMemo(() => {
    if (status === 'error') return 'Verification Failed';
    return course?.title || courseTitleParam || '🎉 Enrollment Successful!';
  }, [status, course, courseTitleParam]);

  // Get hero image from course data
  const heroImage = useMemo(() => {
    if (!course) return null;
    
    // Try thumbnail first
    const thumbnail = (course as any).thumbnail;
    if (thumbnail) {
      if (typeof thumbnail === 'string') return thumbnail;
      if (typeof thumbnail === 'object' && thumbnail.url) return thumbnail.url;
    }
    
    // Try image field
    if (typeof course.image === 'string') return course.image;
    
    // Try attachment
    const firstAttachment = course.attachment?.[0];
    if (firstAttachment) {
      if (typeof firstAttachment === 'string') return firstAttachment;
      if (typeof firstAttachment === 'object' && (firstAttachment as any).url) {
        return (firstAttachment as any).url;
      }
    }
    
    return null;
  }, [course]);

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
              {headerTitle}
            </h1>
            <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
              {info}
            </p>
          </div>

          {/* Course Card */}
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            {/* Only show image if we have one from backend */}
            {heroImage && (
              <div className="relative w-full h-40 sm:h-48 bg-muted">
                <img
                  src={heroImage}
                  alt={course?.title || courseTitleParam || 'Course'}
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
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  {course?.title || courseTitleParam || 'Your Course Enrollment'}
                </h2>
                {finalOrderId && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Order ID: <span className="font-medium text-foreground">{finalOrderId}</span>
                  </p>
                )}
              </div>

              {pdfUrl && (
                <div className="flex items-center justify-between p-3 bg-accent/50 rounded-lg border border-border">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-foreground">Course Materials</p>
                      <p className="text-xs text-muted-foreground">
                        {countdown > 0 ? `Auto-downloading in ${countdown}s` : 'Ready to download'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={triggerDownload}
                    className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                </div>
              )}

              {/* Next Steps */}
              <div className="space-y-2 pt-2">
                <h3 className="text-sm font-semibold text-foreground">What&apos;s Next?</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Course PDF sent to your email</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Download and save for future reference</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Start learning at your own pace</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/academy#courses"
              className="flex-1 bg-primary text-primary-foreground px-6 py-3 rounded-lg text-center text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Browse More Courses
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
}
