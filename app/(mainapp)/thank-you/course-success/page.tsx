"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { track } from "@/lib/analytics";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import DownloadButton from "../DownloadButton";
import Image from "next/image";
import CourseRatingModal from "@/components/academy/CourseRatingModal";
import { Button } from "@/components/ui/button";

interface Course {
  id: string;
  title: string;
  attachment?: any[];
  image?: string;
}

const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDate) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft(null);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!timeLeft)
    return (
      <p className="text-secondary-foreground font-bold">Course has started!</p>
    );

  return (
    <div className="flex gap-4">
      {[
        { label: "Days", value: timeLeft.days },
        { label: "Hours", value: timeLeft.hours },
        { label: "Mins", value: timeLeft.minutes },
        { label: "Secs", value: timeLeft.seconds },
      ].map((item) => (
        <div key={item.label} className="text-center">
          <div className="bg-primary/10 rounded-lg px-3 py-2 min-w-[60px]">
            <span className="text-xl font-bold text-primary">
              {String(item.value).padStart(2, "0")}
            </span>
          </div>
          <p className="text-[10px] uppercase font-bold text-muted-foreground mt-1">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
};

export default function CourseSuccessPage() {
  const search = useSearchParams();
  const orderId = search.get("orderId");
  const tx = search.get("tx");
  // Signed capability token threaded from the purchase-confirmation response
  // (free/Razorpay flows put it in the URL). Guest (no-session) orders need it
  // to pass the pdf-by-order access gate; registered users use their session.
  const dtParam = search.get("dt");
  const courseTitleParam = search.get("title") || "";
  const courseIdParam = search.get("courseId") || "";
  const userEmail = search.get("email") || "";
  const alreadySentParam = search.get("alreadySent") === "true";
  const hasAlreadySentParam = search.has("alreadySent"); // Check if parameter exists in URL

  const [status, setStatus] = useState<
    "init" | "verifying" | "success" | "error"
  >("init");
  const [message, setMessage] = useState<string>("");
  const [finalOrderId, setFinalOrderId] = useState<string | null>(orderId);
  const [course, setCourse] = useState<Course | null>(null);
  const [loadingCourse, setLoadingCourse] = useState<boolean>(!!courseIdParam);
  const [hasVerified, setHasVerified] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [viewUrl, setViewUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState<boolean>(false);
  // Effective download token: seeded from the URL (free/Razorpay flows) and, for
  // the PhonePe flow, filled in from the on-page verify response below.
  const [downloadToken, setDownloadToken] = useState<string | null>(dtParam);
  const [pdfAlreadySent, setPdfAlreadySent] =
    useState<boolean>(alreadySentParam);
  const [courseDetails, setCourseDetails] = useState<{
    startDate?: string;
    startTime?: string;
    startTimePeriod?: string;
    batchDetails?: string;
    showCountdown?: boolean;
  }>({});
  const hasFetchedPdf = useRef<boolean>(false);
  const hasAutoDownloaded = useRef<boolean>(false);

  // Auto-verify PhonePe if redirected with tx parameter
  useEffect(() => {
    // setTimeout(() => {
    //   setModalOpen(true);
    // }, 3000);
    const verifyPhonePe = async () => {
      // Only verify if we have tx parameter and haven't verified yet
      if (!tx || !orderId || hasVerified) return;

      try {
        setStatus("verifying");
        setHasVerified(true); // Mark as verified to prevent duplicate calls

        const res = await fetch(`/api/courses/verify-phonepe`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transactionId: tx, orderId }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          setStatus("error");
          setMessage(
            data.error || data.message || "Payment verification failed.",
          );
          return;
        }

        // Check if payment was actually successful
        // Payment is successful if: isPaid is true AND status is 'completed'
        const isPaymentSuccessful =
          data.isPaid === true &&
          (data.status === "completed" || data.status === "paid");

        if (!isPaymentSuccessful) {
          setStatus("error");
          setMessage(
            data.message ||
              `Payment status: ${
                data.status || "unknown"
              }. Please contact support if amount was deducted.`,
          );
          return;
        }

        // Payment verified successfully. Capture the signed download token from
        // the verify response so guest (no-session) PhonePe buyers can fetch the
        // on-page download (there is no URL token on the PhonePe redirect).
        setFinalOrderId(data.orderId || orderId);
        if (data.downloadToken) setDownloadToken(data.downloadToken);
        setStatus("success");
      } catch (e) {
        console.error("PhonePe verification error:", e);
        setStatus("error");
        setMessage("Payment verification failed. Please contact support.");
      }
    };
    verifyPhonePe();
  }, [tx, orderId, hasVerified]);

  // Fetch user data for download button
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          {
            credentials: "include",
          },
        );
        if (res.ok) {
          const data = await res.json();
          setUserId(data.data?.id || null);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, []);

  // Fetch PDF URL from dedicated endpoint
  useEffect(() => {
    const fetchCoursePDF = async () => {
      // Skip if no orderId or already fetched
      if (!orderId) {
        setLoadingCourse(false);
        return;
      }

      // PhonePe flow (tx present): the download token only arrives from the
      // on-page verify response, so wait until verification has succeeded before
      // fetching. The free/Razorpay flows have no tx and carry their token in the
      // URL from the start, so this guard does not delay them.
      if (tx && status !== "success") {
        return;
      }

      if (hasFetchedPdf.current) {
        return;
      }

      hasFetchedPdf.current = true; // Mark as fetched BEFORE the async call
      setLoadingCourse(true);
      setLoadingPdf(true);

      try {
        // Append the signed token when present so GUEST (no-session) orders pass
        // the pdf-by-order access gate. Registered users are authorised by their
        // session cookie (credentials: include) with or without a token, so this
        // stays fully backward compatible.
        const tokenQuery = downloadToken
          ? `?dt=${encodeURIComponent(downloadToken)}`
          : "";
        // Call dedicated endpoint - returns only PDF URL
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/pdf-by-order/${orderId}${tokenQuery}`,
          { credentials: "include" },
        );

        if (response.ok) {
          const data = await response.json();

          if (data.pdfUrl) {
            setPdfUrl(data.pdfUrl);
          }

          if (data.viewUrl) {
            setViewUrl(data.viewUrl);
          }

          if (data.courseTitle) {
            setCourse({
              id: data.courseId || "",
              title: data.courseTitle,
              attachment: [],
              image: "",
            });
          }

          setCourseDetails({
            startDate:
              data.startDate ||
              (() => {
                const date = new Date();
                date.setDate(date.getDate() + 2);
                return date.toISOString();
              })(),
            startTime: data.startTime || "11:00",
            startTimePeriod: data.startTimePeriod || "AM",
            batchDetails: data.batchDetails || "LIVE BATCH",
            showCountdown: data.showCountdown ?? true,
          });

          // Only update pdfAlreadySent from backend if URL parameter wasn't explicitly provided
          // When URL has alreadySent param (true or false), that takes precedence over backend
          if (data.pdfAlreadySent && !hasAlreadySentParam) {
            setPdfAlreadySent(true);
          }
        }
      } catch (error) {
        console.error("Error fetching course PDF:", error);
        // Don't reset hasFetchedPdf on error to avoid infinite retry loops
      } finally {
        setLoadingCourse(false);
        setLoadingPdf(false);
      }
    };

    fetchCoursePDF();
  }, [orderId, alreadySentParam, hasAlreadySentParam, tx, status, downloadToken]);

  // Define courseTitle before using it in auto-download effect
  const courseTitle = useMemo(() => {
    return course?.title || courseTitleParam || "Your Course";
  }, [course, courseTitleParam]);

  // Auto-download PDF on first visit (only if PDF wasn't already sent)
  useEffect(() => {
    // Create a unique key for this order's auto-download status
    const autoDownloadKey = `pdf-auto-downloaded-${orderId}`;

    // Check if already auto-downloaded in this session
    const alreadyDownloadedInSession = sessionStorage.getItem(autoDownloadKey);

    if (
      pdfUrl &&
      !pdfAlreadySent &&
      !hasAutoDownloaded.current &&
      !alreadyDownloadedInSession &&
      status === "success"
    ) {
      hasAutoDownloaded.current = true;
      // Mark as downloaded in sessionStorage to persist across page navigations
      sessionStorage.setItem(autoDownloadKey, "true");

      // Trigger silent download
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = `${courseTitle}.pdf`;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [pdfUrl, pdfAlreadySent, courseTitle, status, orderId]);

  // Mark success for free flow when orderId is present (no tx)
  useEffect(() => {
    if (!tx && status === "init" && orderId) {
      setStatus("success");
      setFinalOrderId(orderId);
    }
  }, [tx, status, orderId]);

  // Client-side Purchase conversion → Meta Pixel + GA4, deduped against the
  // server CAPI via eventId=orderId. Fire the generic PAYMENT_SUCCESS (not the
  // server's COURSE_PURCHASE_COMPLETED) to avoid double-counting in PostHog/GA.
  const trackedPurchaseRef = useRef(false);
  useEffect(() => {
    const id = finalOrderId || orderId;
    if (trackedPurchaseRef.current || status !== "success" || !id) return;
    trackedPurchaseRef.current = true;
    track(
      "PAYMENT_SUCCESS",
      {
        currency: "INR",
        purchase_type: "course",
        item_name: courseTitleParam ? decodeURIComponent(courseTitleParam) : undefined,
        course_id: courseIdParam || undefined,
        order_id: id,
      },
      { eventId: id },
    );
  }, [status, finalOrderId, orderId, courseTitleParam, courseIdParam]);

  const info = useMemo(() => {
    if (status === "error") return message || "Something went wrong.";
    if (status === "verifying") return "Verifying your payment...";
    return message;
  }, [message, status]);

  const headerTitle = useMemo(() => {
    if (status === "error") return "Verification Failed";
    return "🎉 Enrollment Successful!";
  }, [status]);

  // Get hero image from course data
  const heroImage = useMemo(() => {
    if (!course) return null;

    // Try thumbnail first
    const thumbnail = (course as any).thumbnail;
    if (thumbnail) {
      if (typeof thumbnail === "string") return thumbnail;
      if (typeof thumbnail === "object" && thumbnail.url) return thumbnail.url;
    }

    // Try image field
    if (typeof course.image === "string") return course.image;

    // Try attachment
    const firstAttachment = course.attachment?.[0];
    if (firstAttachment) {
      if (typeof firstAttachment === "string") return firstAttachment;
      if (typeof firstAttachment === "object" && (firstAttachment as any).url) {
        return (firstAttachment as any).url;
      }
    }

    return null;
  }, [course]);

  // const handleRatingSuccess = () => {
  //   setModalOpen(false);
  // };
  // const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const handleOpenPdf = () => {
    const url = viewUrl || pdfUrl;
    if (url) {
      window.location.href = url;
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
            <div
              className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${
                status === "error"
                  ? "bg-red-500/10 border-2 border-red-500/20"
                  : status === "verifying"
                    ? "bg-yellow-500/10 border-2 border-yellow-500/20"
                    : "bg-primary/10 border-2 border-primary/20"
              }`}
            >
              {status === "error" ? (
                <svg
                  className="w-8 h-8 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : status === "verifying" ? (
                <svg
                  className="w-8 h-8 text-yellow-500 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <svg
                  className="w-8 h-8 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
            <h1
              className={`text-2xl md:text-3xl font-bold ${
                status === "error"
                  ? "text-red-600 dark:text-red-400"
                  : "text-secondary-foreground"
              }`}
            >
              {headerTitle}
            </h1>
            {status !== "error" && (
              <p className="text-lg md:text-xl font-semibold text-primary max-w-2xl mx-auto">
                {courseTitle}
              </p>
            )}
            <p
              className={`text-sm md:text-base max-w-2xl mx-auto ${
                status === "error"
                  ? "text-red-600 dark:text-red-400"
                  : "text-muted-foreground"
              }`}
            >
              {info}
            </p>
          </div>

          {/* Course Card - Only show if not error */}
          {status !== "error" && (
            <div className="bg-card rounded-lg border border-border overflow-hidden">
              {/* Only show image if we have one from backend */}
              {heroImage && (
                <div className="relative w-full h-40 sm:h-48 bg-muted">
                  <Image
                    src={heroImage}
                    alt={course?.title || courseTitleParam || "Course"}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
                    priority // optional: agar hero image hai toh priority true karo
                  />
                  <div className="absolute top-3 left-3">
                    <span className="inline-block bg-primary/90 backdrop-blur-sm text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                      Enrolled
                    </span>
                  </div>
                </div>
              )}

              <div className="p-4 sm:p-5 space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-secondary-foreground">
                    {course?.title ||
                      courseTitleParam ||
                      "Your Course Enrollment"}
                  </h2>
                  {finalOrderId && (
                    <div className="text-sm text-muted-foreground mt-2 space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                        <span>Order ID:</span>
                        <span className="font-medium text-foreground break-all">
                          {finalOrderId}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                {/* {courseTitleParam && finalOrderId && (
                  <CourseRatingModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    course={{
                      id: course?.id,
                      title: course?.title || courseTitleParam,
                      orderID: finalOrderId,
                    }}
                    onSuccess={handleRatingSuccess}
                  />
                )} */}

                {/* Email Notification - Simple Text with Icons */}
                {pdfUrl && pdfAlreadySent && (
                  <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      ℹ️ <strong>PDF Already Sent:</strong> The course PDF was
                      already sent to your email previously. Check your inbox or
                      use the download button below.
                    </p>
                  </div>
                )}

                <div className="flex items-start gap-3 py-2">
                  {/* Status Icon */}
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-foreground">
                        {pdfUrl
                          ? pdfAlreadySent
                            ? "Course PDF Previously Sent"
                            : "Course PDF Sent to Your Email"
                          : "Enrollment Confirmation Sent"}
                      </h3>
                      <span className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-400">
                        ✓ {pdfUrl ? "Delivered" : "Confirmed"}
                      </span>
                    </div>
                    {userEmail && (
                      <p className="text-sm text-muted-foreground">
                        {pdfUrl ? "Check your inbox at:" : "Details sent to:"}{" "}
                        <span className="font-medium text-foreground">
                          {userEmail}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                {/* FEATURED: Heavy Schedule & Countdown (Only if no PDF yet) */}
                {!pdfUrl &&
                  (courseDetails.startDate || courseDetails.batchDetails) && (
                    <div className="relative overflow-hidden group">
                      {/* Background Glow */}
                      <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>

                      <div className="relative bg-card rounded-2xl border-2 border-primary/20 overflow-hidden">
                        {/* Header Strip */}
                        <div className="bg-primary/10 border-b border-primary/10 px-6 py-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">
                              Live Course Schedule
                            </span>
                          </div>
                          {courseDetails.batchDetails && (
                            <span className="text-[10px] font-black text-foreground uppercase tracking-wider bg-background px-2 py-1 rounded border border-border/50">
                              {courseDetails.batchDetails}
                            </span>
                          )}
                        </div>

                        <div className="p-6 sm:p-8 space-y-8">
                          {/* Main Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Date Block */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                                <span className="text-xs font-bold uppercase tracking-widest">
                                  Start Date
                                </span>
                              </div>
                              <p className="text-2xl sm:text-3xl font-black text-foreground">
                                {courseDetails.startDate
                                  ? new Date(
                                      courseDetails.startDate,
                                    ).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "long",
                                      year: "numeric",
                                    })
                                  : "TBA"}
                              </p>
                            </div>

                            {/* Time Block */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <svg
                                  className="w-4 h-4"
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
                                <span className="text-xs font-bold uppercase tracking-widest">
                                  Start Time
                                </span>
                              </div>
                              <div className="space-y-1">
                                <p className="text-2xl sm:text-3xl font-black text-foreground flex items-baseline gap-2">
                                  {courseDetails.startTime}{" "}
                                  {courseDetails.startTimePeriod}
                                  <span className="text-sm font-bold text-primary/60">
                                    IST
                                  </span>
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Countdown / Material Status */}
                          {courseDetails.startDate && (
                            <div className="pt-6 border-t border-border/50">
                              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                <div className="space-y-1 text-center sm:text-left">
                                  <p className="text-sm font-bold text-foreground">
                                    Course begins in:
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Materials will unlock automatically
                                  </p>
                                </div>
                                <CountdownTimer
                                  targetDate={courseDetails.startDate}
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Footer Info */}
                        <div className="bg-muted/30 px-6 py-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
                          <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                            <span className="w-1 h-1 rounded-full bg-primary" />
                            Live Session Link will be shared on WhatsApp
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                {/* Next Steps */}
                <div className="space-y-4 pt-2">
                  <div className="space-y-4 pt-4 border-t border-border/50">
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-widest">
                      What&apos;s Next?
                    </h3>
                    <ul className="space-y-3">
                      {pdfUrl ? (
                        <>
                          <li className="flex items-start gap-3 text-sm text-muted-foreground group">
                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <svg
                                className="w-3 h-3"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <span>Download PDF from your email</span>
                          </li>
                          <li className="flex items-start gap-3 text-sm text-muted-foreground group">
                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <svg
                                className="w-3 h-3"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <span>Save the PDF for future reference</span>
                          </li>
                          <li className="flex items-start gap-3 text-sm text-muted-foreground group">
                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <svg
                                className="w-3 h-3"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <span>Start learning at your own pace</span>
                          </li>
                        </>
                      ) : (
                        <>
                          <li className="flex items-start gap-3 text-sm text-muted-foreground group">
                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <svg
                                className="w-3 h-3"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <span>
                              You will receive a confirmation email with your
                              payment receipt.
                            </span>
                          </li>
                          <li className="flex items-start gap-3 text-sm text-muted-foreground group">
                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <svg
                                className="w-3 h-3"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                            <span>
                              Course details such as schedule, joining
                              instructions, and batch information will be shared
                              via email.
                            </span>
                          </li>
                          {/* <li className="flex items-start gap-3 text-sm text-muted-foreground group">
                            <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <span>Stay tuned for further updates on WhatsApp</span>
                          </li> */}
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons - Download and Browse */}
          {status === "success" && orderId && (
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center ">
              {loadingPdf ? (
                <button
                  disabled
                  className="w-full sm:w-auto sm:min-w-[200px] px-6 py-3.5 rounded-lg font-semibold bg-gray-400 text-gray-200 flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-5 h-5 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Loading...
                </button>
              ) : pdfUrl ? (
                <a
                  href={pdfUrl}
                  download
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto sm:min-w-[200px] bg-primary text-primary-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Download Course Files
                </a>
              ) : null}

              {pdfUrl && (
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto sm:min-w-[200px] font-semibold px-6 py-3.5 rounded-lg hover:scale-105 transition-all duration-300"
                  onClick={handleOpenPdf}
                >
                  View PDF
                </Button>
              )}

              <Link
                href="/ai-academy#courses"
                className="w-full sm:w-auto sm:min-w-[200px] bg-card hover:bg-muted text-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold transition-all border-2 border-border hover:border-primary/50"
              >
                Browse More Courses
              </Link>
            </div>
          )}

          {/* Error Card - Show if payment failed */}
          {status === "error" && (
            <div className="bg-card border-2 border-red-500/20 rounded-lg overflow-hidden">
              <div className="bg-gradient-to-r from-red-500/10 to-red-600/10 p-6 border-b border-red-500/20">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2">
                      Payment Verification Failed
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {message ||
                        "We could not verify your payment. This could be due to payment cancellation, network issues, or gateway timeout."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Possible Reasons */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-primary"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Possible Reasons
                  </h4>
                  <ul className="space-y-2">
                    {[
                      "Payment was cancelled or declined by bank",
                      "Network connection interrupted during payment",
                      "Payment gateway timeout or technical issue",
                    ].map((reason, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <svg
                          className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Next Steps */}
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-primary"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    What You Should Do
                  </h4>
                  <ol className="space-y-3">
                    {[
                      "Check your bank account to see if the amount was deducted",
                      "If amount was deducted, contact support with your order ID below",
                      "If no amount was deducted, you can safely try enrolling again",
                    ].map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm text-muted-foreground"
                      >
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
                        <p className="text-xs font-medium text-muted-foreground mb-1">
                          Reference Order ID
                        </p>
                        <p className="text-sm font-mono text-foreground break-all">
                          {finalOrderId}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(finalOrderId);
                        }}
                        className="flex-shrink-0 p-2 hover:bg-muted rounded-md transition-colors"
                        title="Copy Order ID"
                      >
                        <svg
                          className="w-4 h-4 text-muted-foreground"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error Action Buttons */}
          {status === "error" && (
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Link
                href="https://discordapp.com/channels/1179720072370065428/1280188340108525661"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto sm:min-w-[200px] bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3.5 rounded-lg text-center text-sm font-semibold hover:from-red-700 hover:to-red-800 transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
                Contact Support
              </Link>
              <Link
                href="/ai-academy#courses"
                className="w-full sm:w-auto sm:min-w-[200px] bg-card hover:bg-muted text-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold transition-all border-2 border-border hover:border-primary/50"
              >
                Try Again
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* Academy Footer */}
      <AcademyFooter />
    </div>
  );
}
