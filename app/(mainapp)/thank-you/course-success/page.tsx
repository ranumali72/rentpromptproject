"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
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

export default function CourseSuccessPage() {
  const search = useSearchParams();
  const orderId = search.get("orderId");
  const tx = search.get("tx");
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
  // const [modalOpen, setModalOpen] = useState(false);
  const [pdfAlreadySent, setPdfAlreadySent] =
    useState<boolean>(alreadySentParam);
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
            data.error || data.message || "Payment verification failed."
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
              }. Please contact support if amount was deducted.`
          );
          return;
        }

        // Payment verified successfully
        setFinalOrderId(data.orderId || orderId);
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
          }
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

      if (hasFetchedPdf.current) {
        return;
      }

      hasFetchedPdf.current = true; // Mark as fetched BEFORE the async call
      setLoadingCourse(true);
      setLoadingPdf(true);

      try {
        // Call dedicated endpoint - returns only PDF URL
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/pdf-by-order/${orderId}`,
          { credentials: "include" }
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
  }, [orderId, alreadySentParam, hasAlreadySentParam]);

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
                {pdfAlreadySent && (
                  <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      ℹ️ <strong>PDF Already Sent:</strong> The course PDF was
                      already sent to your email previously. Check your inbox or
                      use the download button below.
                    </p>
                  </div>
                )}

                <div className="flex items-start gap-3 py-2">
                  {/* Email Icon */}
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
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>

                  <div className="flex-1 space-y-1">
                    {/* Title with badge */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-foreground">
                        {pdfAlreadySent
                          ? "Course PDF Previously Sent"
                          : "Course PDF Sent to Your Email"}
                      </h3>
                      <span className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-400">
                        ✓ Delivered
                      </span>
                    </div>

                    {/* Email */}
                    {userEmail && (
                      <p className="text-sm text-muted-foreground">
                        Check your inbox at:{" "}
                        <span className="font-medium text-foreground">
                          {userEmail}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Next Steps */}
                <div className="space-y-2 pt-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    What&apos;s Next?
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
                      <span>Download PDF from your email</span>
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
                      <span>Save the PDF for future reference</span>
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
                      <span>Start learning at your own pace</span>
                    </li>
                  </ul>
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
