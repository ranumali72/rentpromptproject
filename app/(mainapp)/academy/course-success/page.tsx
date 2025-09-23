"use client";

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
 import HeaderItems from '@/components/main/header/headeritems';
// import HeaderItems from '@/components/ui/header/headeritems';
import { SidebarComponent } from '@/components/main/sidebar';

export default function CourseSuccessPage() {
  const search = useSearchParams();
  const orderId = search.get('orderId');
  const tx = search.get('tx');
  const prePdfUrl = search.get('pdfUrl');
  const courseTitleParam = search.get('title') || '';
  const coverParam = search.get('cover') || '';

  const [status, setStatus] = useState<'init'|'verifying'|'success'|'error'>('init');
  const [message, setMessage] = useState<string>('');
  const [finalOrderId, setFinalOrderId] = useState<string | null>(orderId);
  const [pdfUrl, setPdfUrl] = useState<string | null>(prePdfUrl);
  const [countdown, setCountdown] = useState<number>(5);
  const [autoTrigger, setAutoTrigger] = useState<boolean>(false);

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
    return courseTitleParam || '🎉 Enrollment Successful!';
  }, [status, courseTitleParam]);

  const heroImage = coverParam || '/img/workshop-default.png';

  return (
    <>
      {/* Header like workshop pages */}
      <div className="sticky top-0 z-50">
        <HeaderItems user={undefined as any} />
      </div>
      <div className="flex min-h-screen bg-background">
        {/* Sidebar like workshop pages */}
        <SidebarComponent />
        <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto space-y-10">
        {/* Hero Header (matches Workshop/Course style) */}
        <div className="relative w-full h-56 sm:h-64 md:h-80 rounded-2xl overflow-hidden shadow-2xl">
          <img
            src={heroImage}
            alt={headerTitle}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/img/workshop-default.png'; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          {/* Badge + Title overlay */}
          <div className="absolute top-4 left-4 flex gap-2">
            <div className="bg-black/80 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
              ENROLLMENT SUCCESS
            </div>
          </div>
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{headerTitle}</h1>
            <p className="text-white/90 text-base md:text-lg max-w-3xl">{info}</p>
          </div>
        </div>

        {/* Course Details Card */}
        <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
            <h2 className="text-lg font-semibold text-white">Course Details</h2>
          </div>
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  {courseTitleParam || 'Your Course Enrollment'}
                </h3>
                {finalOrderId && (
                  <div className="flex items-center text-muted-foreground">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V7a2 2 0 012-2h5l2 2h5a2 2 0 012 2v10a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-sm">Order ID: <span className="font-semibold">{finalOrderId}</span></span>
                  </div>
                )}
              </div>
              {pdfUrl && (
                <div className="text-right">
                  <div className="text-sm text-muted-foreground mb-1">
                    {countdown > 0 ? `Auto-downloading in ${countdown}s...` : 'Ready to download'}
                  </div>
                  <button
                    onClick={triggerDownload}
                    className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Download PDF
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Next Steps Card */}
        <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-teal-600 px-6 py-4">
            <h2 className="text-lg font-semibold text-white flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              What&apos;s Next?
            </h2>
          </div>
          <div className="p-6">
            <ul className="space-y-3">
              <li className="flex items-start">
                <div className="flex-shrink-0 w-6 h-6 bg-green-500/15 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-gray-700">We&apos;ve sent your course PDF to your email</span>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-500/15 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                </div>
                <span className="text-gray-700">Download and save your materials for future reference</span>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 w-6 h-6 bg-purple-500/15 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                </div>
                <span className="text-gray-700">Start learning at your own pace</span>
              </li>
            </ul>
          </div>
        </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/academy"
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-center font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Browse More Courses
            </Link>
            <Link
              href="/"
              className="flex-1 bg-white border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl text-center font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Go to Home
            </Link>
          </div>
        </div>
        </main>
      </div>
    </>
  );
}
