"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import { CheckCircle, Eye, X } from "lucide-react";

export default function BrochureDownloadPage() {
  const search = useSearchParams();
  const orderId = search.get("orderId");
  const courseTitle = search.get("title") || "Course";

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [viewUrl, setViewUrl] = useState<string | null>(null);
  const [isPdfFull, setIsPdfFull] = useState(false);

  // Fetch brochure details
  useEffect(() => {
    if (!orderId) {
      setError("Order ID is missing");
      setLoading(false);
      return;
    }

    const fetchBrochure = async () => {
      try {
        setLoading(true);
        const backendUrl =
          process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || "http://localhost:3001";
        const apiUrl = `${backendUrl}/api/courses/brochure-by-order/${orderId}`;

        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.success && data.viewUrl) {
          setViewUrl(data.viewUrl);
        } else {
          setError(data.error || "Brochure not found");
        }
      } catch (err) {
        console.error("Error fetching brochure:", err);
        setError("Failed to load brochure");
      } finally {
        setLoading(false);
      }
    };

    fetchBrochure();
  }, [orderId]);

  return (
    <div className="min-h-screen bg-background">
      <AcademyNavbar />

      <main className="pt-32 md:pt-40 pb-16 px-4 sm:px-6 lg:px-8">
        {loading && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-foreground text-lg">Loading brochure...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center max-w-md">
              <div className="bg-red-500/10 border border-red-500 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-foreground mb-2">
                  Error
                </h2>
                <p className="text-muted-foreground">{error}</p>
              </div>
              <Link
                href="/ai-academy"
                className="inline-block bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg transition-colors"
              >
                Back to Academy
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && viewUrl && (
          <div className="max-w-3xl mx-auto space-y-6 md:space-y-8">
            {/* Success Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 border-2 border-primary/20 rounded-full mb-4">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-secondary-foreground mb-2">
                Brochure Downloaded!
              </h1>
              <p className="text-lg md:text-xl font-semibold text-primary max-w-2xl mx-auto">
                {decodeURIComponent(courseTitle)}
              </p>
            </div>
            {/* Success Message */}
            <div className="bg-card rounded-lg border border-border p-6 mb-6">
              <p className="text-muted-foreground text-center">
                Your details have been submitted successfully. Click the button
                below to view the course brochure.
              </p>
            </div>
            {/* View Brochure Button */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <button
                onClick={() => setIsPdfFull(true)}
                className="w-full sm:w-auto sm:min-w-[200px] bg-primary text-primary-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                <Eye className="w-5 h-5" />
                View Brochure
              </button>

              <Link
                href="/ai-academy#courses"
                className="w-full sm:w-auto sm:min-w-[200px] bg-card hover:bg-muted text-foreground px-6 py-3.5 rounded-lg text-center text-sm font-semibold transition-all border-2 border-border hover:border-primary/50"
              >
                Browse More Courses
              </Link>
            </div>
          </div>
        )}

        {/* Full-Screen PDF Modal */}
        {isPdfFull && viewUrl && (
          <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center">
            {/* Close Button */}
            <button
              onClick={() => setIsPdfFull(false)}
              className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 border border-white/30 rounded-full p-2 transition"
              aria-label="Close PDF"
            >
              <X size={28} />
            </button>

            {/* PDF Viewer */}
            <iframe
              src={viewUrl}
              className="w-[95vw] h-[95vh] rounded-lg shadow-xl"
              style={{ border: "none" }}
              title="Course Brochure"
            />
          </div>
        )}
      </main>

      <AcademyFooter />
    </div>
  );
}
