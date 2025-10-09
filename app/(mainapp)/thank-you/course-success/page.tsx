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
  const courseTitleParam = search.get('title') || '';
  const courseIdParam = search.get('courseId') || '';
  const userEmail = search.get('email') || '';

  const [status, setStatus] = useState<'init'|'verifying'|'success'|'error'>('init');
  const [message, setMessage] = useState<string>('');
  const [finalOrderId, setFinalOrderId] = useState<string | null>(orderId);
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

  // Mark success for free flow when orderId is present (no tx)
  useEffect(() => {
    if (!tx && status === 'init' && orderId) {
      setStatus('success');
    }
  }, [tx, status, orderId]);

  const info = useMemo(() => {
    if (status === 'error') return message || 'Something went wrong.';
    if (status === 'verifying') return 'Verifying your payment...';
    return message;
  }, [message, status]);

  const courseTitle = useMemo(() => {
    return course?.title || courseTitleParam || 'Your Course';
  }, [course, courseTitleParam]);

  const headerTitle = useMemo(() => {
    if (status === 'error') return 'Verification Failed';
    return '🎉 Enrollment Successful!';
  }, [status]);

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
            {status !== 'error' && (
              <p className="text-lg md:text-xl font-semibold text-primary max-w-2xl mx-auto">
                {courseTitle}
              </p>
            )}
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

              {/* Email Notification - Simple Text with Icons */}
              <div className="flex items-start gap-3 py-2">
                {/* Email Icon */}
                <svg className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                
                <div className="flex-1 space-y-1">
                  {/* Title with badge */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-semibold text-foreground">
                      Course PDF Sent to Your Email
                    </h3>
                    <span className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-400">
                      ✓ Delivered
                    </span>
                  </div>
                  
                  {/* Email */}
                  {userEmail && (
                    <p className="text-sm text-muted-foreground">
                      Check your inbox at: <span className="font-medium text-foreground">{userEmail}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Next Steps */}
              <div className="space-y-2 pt-2">
                <h3 className="text-sm font-semibold text-foreground">What&apos;s Next?</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Download PDF from your email</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Save the PDF for future reference</span>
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
