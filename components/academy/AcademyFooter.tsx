"use client";

import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";
import { Icons } from "@/components/Icons";
import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "../ui/button";
import { validateCourseAccess } from "@/lib/academy-validation";
import { Course } from "./courseDetail";
import { Star } from "lucide-react";
import CourseEnrollmentModal from "./CourseEnrollmentModal";
import CourseQueryModal from "./CourseQueryModal";

const AcademyFooter = ({ courseId }: { courseId?: string }) => {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();
  const isMainPage = pathname === "/ai-academy";
  const [showFooter, setShowFooter] = useState(false);
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState<Course | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [queryModalOpen, setQueryModalOpen] = useState(false);

  const handleEnrollmentSuccess = (orderId: string) => {
    setModalOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowFooter(true);
      } else {
        setShowFooter(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchCourseDetails = useCallback(async () => {
    if (!courseId) return;

    try {
      setLoading(true);

      // Use unified backend public endpoint: /api/courses/public/:courseId (supports both ID and slug)
      const apiUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public/${courseId}?depth=2`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Failed to fetch course: ${response.status}`);
      }

      const data = await response.json();
      const courseData = data.success ? data.data : data;

      if (courseData && courseData.id) {
        // Validate course access
        const validation = validateCourseAccess(courseData, null);
        if (!validation.canAccess) {
          // Course access denied
          setCourse(null);
          return;
        }
        setCourse(courseData);
      } else {
        // No course data found
        setCourse(null);
      }
    } catch (error) {
      // Error fetching course
      setCourse(null);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCourseDetails();
  }, [fetchCourseDetails]);

  return (
    <footer className="">
      <div className="max-w-screen-xl px-4 py-16 mx-auto sm:px-6 lg:px-8 bg-background flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="pl-0 lg:pl-12 items-center grid-col-2 lg:items-start lg:justify-start justify-center">
            <Link
              href="/ai-academy"
              className="flex lg:items-start items-center lg:justify-start justify-center lg:ml-0"
            >
              <Icons.fulllogo className="h-12 w-auto fill-primary" />
            </Link>
            <div className="flex mt-8 lg:mt-4 items-center lg:items-center lg:justify-start justify-center space-x-6 text-primary">
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.facebook.com/people/Rentprompts-Academy/61576530429866/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Facebook </span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.threads.com/rentprompts/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only">Threads</span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 512 512"
                  aria-hidden="true"
                >
                  <path
                    fillRule="nonzero"
                    d="M342.382 237.037a175.843 175.843 0 00-6.707-3.045c-3.947-72.737-43.692-114.379-110.428-114.805-38.505-.256-72.972 15.445-94.454 48.041l36.702 25.178c15.265-23.159 39.221-28.097 56.864-28.097.203 0 .408 0 .61.003 21.973.139 38.555 6.528 49.287 18.987 7.81 9.071 13.034 21.606 15.62 37.425-19.482-3.312-40.552-4.329-63.077-3.039-63.449 3.656-104.24 40.661-101.5 92.081 1.39 26.083 14.384 48.522 36.586 63.18 18.773 12.391 42.95 18.451 68.078 17.08 33.183-1.819 59.214-14.48 77.376-37.631 13.793-17.579 22.516-40.362 26.368-69.068 15.814 9.543 27.535 22.103 34.007 37.2 11.007 25.665 11.648 67.84-22.764 102.222-30.15 30.121-66.392 43.151-121.164 43.554-60.757-.45-106.707-19.934-136.582-57.914-27.976-35.563-42.434-86.93-42.973-152.675.539-65.745 14.997-117.113 42.973-152.675 29.875-37.979 75.824-57.464 136.581-57.914 61.197.455 107.948 20.033 138.967 58.195 15.21 18.713 26.677 42.248 34.236 69.688l43.011-11.476c-9.163-33.775-23.581-62.881-43.203-87.017C357.031 25.59 298.872.519 223.935 0h-.3C148.851.518 91.343 25.683 52.709 74.794 18.331 118.498.598 179.308.002 255.534l-.002.18.002.18c.596 76.226 18.329 137.037 52.707 180.741 38.634 49.11 96.142 74.277 170.926 74.794h.3c66.487-.462 113.352-17.868 151.96-56.442 50.511-50.463 48.991-113.717 32.342-152.548-11.944-27.847-34.716-50.464-65.855-65.402zm-114.795 107.93c-27.809 1.566-56.7-10.917-58.124-37.652-1.056-19.823 14.108-41.942 59.83-44.577 5.237-.302 10.375-.45 15.422-.45 16.609 0 32.146 1.613 46.272 4.702-5.268 65.798-36.173 76.483-63.4 77.977z"
                  />
                </svg>
              </Link>
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.reddit.com/r/RentPrompts/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only">Reddit</span>
                <svg
                  className="w-7 h-7"
                  fill="currentColor"
                  viewBox="0 0 32 32"
                  aria-hidden="true"
                >
                  <path d="M 18.65625 4 C 16.558594 4 15 5.707031 15 7.65625 L 15 11.03125 C 12.242188 11.175781 9.742188 11.90625 7.71875 13.0625 C 6.945313 12.316406 5.914063 12 4.90625 12 C 3.816406 12 2.707031 12.355469 1.9375 13.21875 L 1.9375 13.25 L 1.90625 13.28125 C 1.167969 14.203125 0.867188 15.433594 1.0625 16.65625 C 1.242188 17.777344 1.898438 18.917969 3.03125 19.65625 C 3.023438 19.769531 3 19.882813 3 20 C 3 22.605469 4.574219 24.886719 6.9375 26.46875 C 9.300781 28.050781 12.488281 29 16 29 C 19.511719 29 22.699219 28.050781 25.0625 26.46875 C 27.425781 24.886719 29 22.605469 29 20 C 29 19.882813 28.976563 19.769531 28.96875 19.65625 C 30.101563 18.917969 30.757813 17.777344 30.9375 16.65625 C 31.132813 15.433594 30.832031 14.203125 30.09375 13.28125 L 30.0625 13.25 C 29.292969 12.386719 28.183594 12 27.09375 12 C 26.085938 12 25.054688 12.316406 24.28125 13.0625 C 22.257813 11.90625 19.757813 11.175781 17 11.03125 L 17 7.65625 C 17 6.675781 17.558594 6 18.65625 6 C 19.175781 6 19.820313 6.246094 20.8125 6.59375 C 21.65625 6.890625 22.75 7.21875 24.15625 7.3125 C 24.496094 8.289063 25.414063 9 26.5 9 C 27.875 9 29 7.875 29 6.5 C 29 5.125 27.875 4 26.5 4 C 25.554688 4 24.738281 4.535156 24.3125 5.3125 C 23.113281 5.242188 22.246094 4.992188 21.46875 4.71875 C 20.566406 4.402344 19.734375 4 18.65625 4 Z M 16 13 C 19.152344 13 21.964844 13.867188 23.9375 15.1875 C 25.910156 16.507813 27 18.203125 27 20 C 27 21.796875 25.910156 23.492188 23.9375 24.8125 C 21.964844 26.132813 19.152344 27 16 27 C 12.847656 27 10.035156 26.132813 8.0625 24.8125 C 6.089844 23.492188 5 21.796875 5 20 C 5 18.203125 6.089844 16.507813 8.0625 15.1875 C 10.035156 13.867188 12.847656 13 16 13 Z M 4.90625 14 C 5.285156 14 5.660156 14.09375 5.96875 14.25 C 4.882813 15.160156 4.039063 16.242188 3.53125 17.4375 C 3.277344 17.117188 3.125 16.734375 3.0625 16.34375 C 2.953125 15.671875 3.148438 14.976563 3.46875 14.5625 C 3.472656 14.554688 3.464844 14.539063 3.46875 14.53125 C 3.773438 14.183594 4.316406 14 4.90625 14 Z M 27.09375 14 C 27.683594 14 28.226563 14.183594 28.53125 14.53125 C 28.535156 14.539063 28.527344 14.554688 28.53125 14.5625 C 28.851563 14.976563 29.046875 15.671875 28.9375 16.34375 C 28.875 16.734375 28.722656 17.117188 28.46875 17.4375 C 27.960938 16.242188 27.117188 15.160156 26.03125 14.25 C 26.339844 14.09375 26.714844 14 27.09375 14 Z M 10.5 17 C 9.671875 17 9 17.671875 9 18.5 C 9 19.328125 9.671875 20 10.5 20 C 11.328125 20 12 19.328125 12 18.5 C 12 17.671875 11.328125 17 10.5 17 Z M 21.5 17 C 20.671875 17 20 17.671875 20 18.5 C 20 19.328125 20.671875 20 21.5 20 C 22.328125 20 23 19.328125 23 18.5 C 23 17.671875 22.328125 17 21.5 17 Z M 11.25 22 C 11.558594 22.597656 12.011719 23.109375 12.5625 23.5 C 13.816406 24.433594 15.433594 25 17 25 C 18.566406 25 20.183594 24.433594 21.4375 23.5 C 21.988281 23.109375 22.441406 22.597656 22.75 22 L 20.875 22 C 20.664063 22.25 20.414063 22.464844 20.125 22.65625 C 19.257813 23.234375 18.167969 23.5 17 23.5 C 15.832031 23.5 14.742188 23.234375 13.875 22.65625 C 13.585938 22.464844 13.335938 22.25 13.125 22 Z" />
                </svg>
              </Link>
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.instagram.com/rentprompts.academy/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Instagram </span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
              {/* <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://x.com/RentPrompts"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> X </span>
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 396 396"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
                </svg>
              </Link> */}
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.linkedin.com/company/crex-rentprompts"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> LinkedIn </span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12 0C5.373 0 0 5.373 0 12c0 6.627 5.373 12 12 12 6.627 0 12-5.373 12-12 0-6.627-5.373-12-12-12zm-2.708 18H6.5v-7h2.792v7zm-1.396-8.04c-.89 0-1.61-.73-1.61-1.62 0-.89.72-1.62 1.61-1.62.89 0 1.61.73 1.61 1.62 0 .89-.72 1.62-1.61 1.62zm10.396 8.04h-2.792v-3.403c0-.813-.015-1.86-1.134-1.86-1.134 0-1.309.886-1.309 1.803V18h-2.792v-7h2.683v.961h.04c.375-.71 1.292-1.46 2.662-1.46 2.847 0 3.372 1.872 3.372 4.303V18z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 gap-y-8 w-full sm:gap-8 lg:col-span-2">
            {/* Learning */}
            <div className="col-start-1 text-center md:text-center">
              <p className="font-medium text-secondary-foreground">Learning</p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary justify-center">
                <Link
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href={isMainPage ? "#courses" : "/ai-academy#courses"}
                >
                  Courses
                </Link>
                <Link
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href={isMainPage ? "#workshops" : "/ai-academy#workshops"}
                >
                  Workshops
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/blog"
                >
                  Blog
                </Link>
              </nav>
            </div>
            <div className="col-start-2 text-center md:text-center">
              <p className="font-medium text-secondary-foreground">Company</p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary justify-center">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/aboutus"
                >
                  About Us
                </Link>
                <Link
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href={isMainPage ? "#business" : "/ai-academy#business"}
                >
                  For Business
                </Link>
                <button
                  onClick={() => setQueryModalOpen(true)}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors mx-auto"
                >
                  Support
                </button>
                {/* <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/contact-us#write-to-us"
                >
                  Contact Us
                </Link> */}
              </nav>
            </div>
            <div className="col-start-1 md:col-start-auto text-center md:text-center">
              <p className="font-medium text-secondary-foreground">Legal</p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary justify-center">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground "
                  href="/termsandconditions"
                >
                  Terms
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground "
                  href="/privacypolicy"
                >
                  Privacy
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground "
                  href="/refundpolicy"
                >
                  Refund Policy
                </Link>
                
              </nav>
            </div>
          </div>
        </div>
        <div className="pb-4 pt-2 sm:pb-10 justify-center lg:justify-start gap-4   sm:flex-row">
          <p className="text-muted-foreground text-center text-xs">
            ©{currentYear} RentPrompts, LLC. All rights reserved.
          </p>
        </div>

        {/* footer divya */}

        {courseId && (
          <div
            className={`xl:hidden fixed bottom-0 left-0 w-full
          bg-black/80 backdrop-blur-md border-t border-white/30 shadow-lg z-50
         transition-transform duration-300 ease-in-out
          ${showFooter ? "translate-y-0" : "translate-y-full"}`}
          >
            <div className="w-full px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className=" font-mackinac text-sm text-white leading-tight truncate">
                    {course?.title}

                    {/* 2 Day Gen-AI Mastermind */}
                  </h3>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="text-xl font-bold text-white">
                      {course?.cost === 0 ? (
                        "Free"
                      ) : (
                        `₹${Number(course?.cost).toLocaleString('en-IN')}`
                      )}
                    </p>
                    {course?.originalPrice && course.originalPrice > (course.cost ?? 0) && (
                      <span className="text-sm text-gray-400 line-through">
                        ₹{Number(course.originalPrice).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  {/* Rating Section in Footer */}
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => {
                        const ratingValue = Number((course as any)?.rating || 4.5);
                        const fillPercentage = Math.max(0, Math.min(100, (ratingValue - i) * 100));
                        return (
                          <div key={i} className="relative w-3 h-3">
                            <Star className="w-3 h-3 text-white/30" />
                            <div
                              className="absolute inset-0 overflow-hidden"
                              style={{ width: `${fillPercentage}%` }}
                            >
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <span className="text-[10px] text-gray-400">
                      ({(course as any)?.rating || "4.5"})
                    </span>
                  </div>
                </div>
                <Button
                  variant="gradient"
                  size="lg"
                  className="inline-flex items-center text-center justify-center gap-2 font-semibold transition-all duration-200 ease-in-out transform hover:-translate-y-1"
                  onClick={() => setModalOpen(true)}
                >
                  {course?.isFree || (course?.cost ?? 0) === 0
                    ? "Get Free Course"
                    : "Enroll Now"}
                  {/* <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" /> */}
                </Button>

                {/* Course Enrollment Modal */}
                {course && (
                  <CourseEnrollmentModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    course={{
                      id: course.id,
                      title: course.title,
                      cost: course.cost || 0,
                      isFree: course.isFree || (course.cost ?? 0) === 0,
                      status: course.status,
                    }}
                    onSuccess={handleEnrollmentSuccess}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Course Query Modal */}
        <CourseQueryModal
          isOpen={queryModalOpen}
          onClose={() => setQueryModalOpen(false)}
          course={{
            id: course?.id || "general",
            title: course?.title || "Academy Support",
          }}
          onSuccess={() => setQueryModalOpen(false)}
        />

        {/* end footer divya */}
      </div>
    </footer>
  );
};

export default AcademyFooter;
