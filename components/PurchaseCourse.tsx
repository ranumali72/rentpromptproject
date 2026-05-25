"use client";
import React, { useState, useEffect, useCallback } from "react";
import DownloadButton from "@/app/(mainapp)/thank-you/DownloadButton";
import Loader from "@/components/Loader";
import { Loader2, Calendar, BookOpen } from "lucide-react";
import Link from "next/link";
import { Purchase } from "@/server/payload-types";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";

interface PurchaseCourseProps {
  user: any;
  initialPurchases: any[];
  initialPagination: {
    totalDocs: number;
    totalPages: number;
    page: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

const PurchasesPage = ({
  user,
  initialPurchases,
  initialPagination,
}: PurchaseCourseProps) => {
  const [showAlldescription, setShowAllDescription] = useState(null);
  const [purchases, setPurchases] = useState<any[]>(initialPurchases);
  const [pagination, setPagination] = useState(initialPagination);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Load more purchases
  const loadMorePurchases = useCallback(async () => {
    if (isLoadingMore || !pagination.hasNextPage) return;
    
    setIsLoadingMore(true);
    const nextPage = pagination.page + 1;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/getUserPurchases?purchaseType=course&page=${nextPage}&limit=10`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPurchases(prev => [...prev, ...data.data]);
        setPagination(data);
      }
    } catch (error) {
      console.error("Error loading more purchases:", error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [pagination, isLoadingMore]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore && pagination.hasNextPage) {
          loadMorePurchases();
        }
      },
      { threshold: 0.1 }
    );

    const loadMoreTrigger = document.getElementById('load-more-trigger-courses');
    if (loadMoreTrigger) {
      observer.observe(loadMoreTrigger);
    }

    return () => {
      if (loadMoreTrigger) {
        observer.unobserve(loadMoreTrigger);
      }
    };
  }, [loadMorePurchases, isLoadingMore, pagination.hasNextPage]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleCardClick = (purchase: Purchase) => {
    console.log('Purchase data:', purchase);
    console.log('Course data:', purchase?.course);
    console.log('CoursePDF:', purchase?.course?.coursePDF);
    setShowAllDescription(purchase);
  };

  const validPurchases = purchases.filter((purchase: any) => purchase?.course && typeof purchase.course === 'object');

  return (
    <>
      <Loader />
      <div className="mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-0 md:mb-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl text-left text-foreground">
              Course Purchases
            </h1>
            <p className="text-muted-foreground mt-2">
              Total Purchases: {pagination.totalDocs}
            </p>
          </div>
        </div>

        {validPurchases.length === 0 ? (
          <div className="text-center mt-20 mb-20 text-muted-foreground">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg">No Course Purchases Yet</p>
              <Link
                href="/ai-academy"
                className="text-sm font-medium text-primary hover:text-primary/80 transition"
                target="_blank"
                rel="noopener noreferrer"
              >
                Browse Courses →
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Courses Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 py-4 sm:py-6">
              {validPurchases.map((purchase: any) => (
                <div
                  key={purchase.id}
                  className="bg-card border border-border p-4 sm:p-6 rounded-lg 
                           shadow-sm hover:shadow-md cursor-pointer 
                           transition-all duration-300 h-full flex flex-col
                           hover:border-primary/30"
                  onClick={() => handleCardClick(purchase)}
                >
                  <div className="space-y-3 sm:space-y-4 text-foreground flex-1">
                    {/* Course Name */}
                    <div>
                      <p className="text-sm font-semibold text-secondary-foreground mb-1">
                        Course
                      </p>
                      <p className="text-base sm:text-lg font-medium line-clamp-2">
                        {purchase?.course?.title || 'Course Title'}
                      </p>
                    </div>

                    {/* Purchase Details */}
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs font-semibold text-secondary-foreground mb-1">
                          Purchase ID
                        </p>
                        <p className="text-xs font-mono bg-muted/50 px-2 py-1 rounded truncate">
                          {purchase.id.substring(0, 16)}...
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs font-semibold text-secondary-foreground mb-1">
                            Date
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            {formatDate(purchase.createdAt)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-secondary-foreground mb-1">
                            Price
                          </p>
                          <p className="text-xs sm:text-sm font-semibold text-green-600">
                            {purchase?.course?.cost === 0 || !purchase?.course?.cost
                              ? "Free"
                              : `₹${purchase.course.cost}`}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Download Button */}
                    <div
                      className="pt-2 sm:pt-3 mt-auto"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {purchase?.course?.coursePDF ? (
                        <DownloadButton
                          productFiles={purchase.course.coursePDF}
                          product={purchase.course}
                          userId={user?.id}
                          type="course"
                        />
                      ) : (
                        <div className="text-xs text-muted-foreground bg-muted/50 px-3 py-2 rounded">
                          Course materials not available
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Section */}
            {pagination.hasNextPage && (
              <div id="load-more-trigger-courses" className="flex justify-center items-center py-6 sm:py-8">
                <div className="flex flex-col items-center gap-3 sm:gap-4">
                  {isLoadingMore && (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm sm:text-base">
                      <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                      Loading more courses...
                    </div>
                  )}
                  {!isLoadingMore && (
                    <Button
                      variant="outline"
                      onClick={loadMorePurchases}
                      className="text-sm px-4 py-2 h-auto"
                    >
                      Load More ({validPurchases.length} of {pagination.totalDocs})
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Continue Shopping */}
            <div className="mt-4 text-center">
              <Link
                href="/ai-academy"
                className="text-sm font-medium text-primary hover:text-primary/80 transition"
                target="_blank"
                rel="noopener noreferrer"
              >
                Browse More Courses →
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {showAlldescription && (
        <SpaceModal
          title=""
          description=""
          isOpen={true}
          onClose={() => {
            setShowAllDescription(null);
          }}
        >
          <div className="space-y-4 py-4">
            {/* Course Title */}
            <h2 className="text-3xl font-bold text-foreground">
              {showAlldescription?.course?.title}
            </h2>

            {/* Instructor */}
            {showAlldescription?.course?.instructor && (
              <p className="text-base text-muted-foreground">
                <span className="font-semibold">Instructor:</span>{" "}
                {typeof showAlldescription.course.instructor === 'string' 
                  ? showAlldescription.course.instructor 
                  : showAlldescription.course.instructor.name}
              </p>
            )}

            {/* Price & Date */}
            <div className="flex items-center gap-6 text-sm">
              <p className="text-muted-foreground">
                <span className="font-semibold">Price:</span>{" "}
                <span className="text-primary font-bold text-lg">
                  {showAlldescription?.course?.cost === 0 || !showAlldescription?.course?.cost
                    ? "Free"
                    : `₹${showAlldescription.course.cost}`}
                </span>
              </p>
              <p className="text-muted-foreground">
                <span className="font-semibold">Enrolled:</span>{" "}
                {new Date(showAlldescription.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>

            {/* Status Badge */}
            <div>
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                ✓ Enrolled
              </span>
            </div>

            {/* Description */}
            <div className="pt-4 border-t border-border">
              <h3 className="text-lg font-semibold text-foreground mb-2">Course Description</h3>
              <p className="text-base text-muted-foreground leading-relaxed">
                {typeof showAlldescription?.course?.description === 'string'
                  ? showAlldescription.course.description
                  : showAlldescription?.course?.shortDescription || 'No description available'}
              </p>
            </div>

            {/* Download Button in Modal - Always show for purchased courses */}
            <div className="pt-4 border-t border-border">
              <h3 className="text-lg font-semibold text-foreground mb-3">Course Materials</h3>
              {showAlldescription?.course?.coursePDF ? (
                <div onClick={(e) => e.stopPropagation()}>
                  <DownloadButton
                    productFiles={showAlldescription.course.coursePDF}
                    product={showAlldescription.course}
                    userId={user?.id}
                    type="course"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Course materials will be available soon.
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="pt-6 space-x-2 flex items-center justify-end border-t border-border">
              <Button
                variant="outline"
                onClick={() => setShowAllDescription(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </SpaceModal>
      )}
    </>
  );
};

export default PurchasesPage;
