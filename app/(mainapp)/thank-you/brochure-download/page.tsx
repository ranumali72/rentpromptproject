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
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900 to-gray-900">
      <AcademyNavbar />

      <main className="container mx-auto px-4 py-12">
        {loading && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
              <p className="text-white text-lg">Loading brochure...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center max-w-md">
              <div className="bg-red-500/10 border border-red-500 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-white mb-2">Error</h2>
                <p className="text-gray-300">{error}</p>
              </div>
              <Link
                href="/ai-academy"
                className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors"
              >
                Back to Academy
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && viewUrl && (
          <div className="max-w-2xl mx-auto">
            {/* Success Header */}
            <div className="text-center mb-8 pt-16">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500/20 rounded-full mb-4">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Brochure Downloaded!
              </h1>
              <p className="text-xl text-purple-300">
                {decodeURIComponent(courseTitle)}
              </p>
            </div>

            {/* Success Message */}
            <div className="bg-white/10 backdrop-blur-sm border border-purple-500/30 rounded-lg p-6 mb-6">
              <p className="text-white text-center">
                Your details have been submitted successfully. Click the button
                below to view the course brochure.
              </p>
            </div>

            {/* View Brochure Button */}
            <div className="space-y-4">
              <button
                onClick={() => setIsPdfFull(true)}
                className="flex items-center justify-center gap-2 w-full bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg transition-colors font-semibold text-lg shadow-lg"
              >
                <Eye className="w-5 h-5" />
                View Brochure
              </button>

              <Link
                href="/ai-academy#courses"
                className="block text-center bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg transition-colors border border-purple-500/30"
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
