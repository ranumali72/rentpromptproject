"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";

export default function CourseComingSoonPage() {
  const search = useSearchParams();
  const courseTitle = search.get("title") || "This Course";
  const userEmail = search.get("email") || "";

  return (
    <div className="min-h-screen bg-background">
      {/* Academy Navigation */}
      <AcademyNavbar />

      {/* Main Content */}
      <main className="pt-32 md:pt-40 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6 md:space-y-8">
          {/* Success Icon & Title */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-500/10 border-2 border-yellow-500/20">
              <svg
                className="w-8 h-8 text-yellow-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-secondary-foreground">
              Course Coming Soon!
            </h1>
            <p className="text-lg md:text-xl font-semibold text-primary max-w-2xl mx-auto">
              {courseTitle}
            </p>
            <p className="text-sm md:text-base max-w-2xl mx-auto text-muted-foreground">
              Your details have been submitted successfully
            </p>
          </div>

          {/* Info Card */}
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <div className="p-4 sm:p-5 space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-secondary-foreground">
                  Thank You for Your Interest!
                </h2>
                <p className="text-sm text-muted-foreground mt-2">
                  We're currently preparing the course materials for{" "}
                  <span className="font-medium text-foreground">
                    {courseTitle}
                  </span>
                  .
                </p>
              </div>

              {/* Email Notification */}
              <div className="flex items-start gap-3 py-2 bg-muted/30 rounded-lg p-4">
                <svg
                  className="w-6 h-6 text-primary flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>

                <div className="flex-1 space-y-1">
                  <h3 className="text-base font-semibold text-foreground">
                    We'll Notify You When Ready
                  </h3>
                  {userEmail && (
                    <p className="text-sm text-muted-foreground">
                      Notification will be sent to:{" "}
                      <span className="font-medium text-foreground">
                        {userEmail}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* What Happens Next */}
              <div className="space-y-2 pt-2">
                <h3 className="text-sm font-semibold text-foreground">
                  What Happens Next?
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg
                      className="w-4 h-4 mt-0.5 text-primary flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>
                      Our team is working on finalizing the course content
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg
                      className="w-4 h-4 mt-0.5 text-primary flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>
                      You'll receive an email notification once the course is
                      available
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg
                      className="w-4 h-4 mt-0.5 text-primary flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>
                      As an early applicant, you may receive special offers or
                      early access
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link
              href="/ai-academy#courses"
              className="w-full sm:w-auto sm:min-w-[200px] bg-primary text-primary-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
            >
              Browse Other Courses
            </Link>
          </div>
        </div>
      </main>

      {/* Academy Footer */}
      <AcademyFooter />
    </div>
  );
}