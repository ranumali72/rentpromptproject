"use client";
import React, { useState, useEffect, useCallback } from "react";
import DownloadButton from "@/app/(mainapp)/thank-you/DownloadButton";
import Loader from "@/components/Loader";
import Link from "next/link";
import { Purchase } from "@/server/payload-types";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, Tag, Download, ExternalLink } from "lucide-react";
import Image from "next/image";
interface PurchaseProductProps {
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

const PurchaseProduct = ({
  user,
  initialPurchases,
  initialPagination,
}: PurchaseProductProps) => {
  const [showAlldescription, setShowAllDescription] = useState(null);
  const [purchases, setPurchases] = useState<any[]>(initialPurchases);
  const [pagination, setPagination] = useState(initialPagination);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const truncateDescription = (text: string | undefined, wordLimit: number = 50): string => {
  if (!text) return "No description available.";
  const words = text.split(' ');
  if (words.length <= wordLimit) return text;
  return words.slice(0, wordLimit).join(' ') + '...';
};

  // Load more purchases
  const loadMorePurchases = useCallback(async () => {
    if (isLoadingMore || !pagination.hasNextPage) return;
    
    setIsLoadingMore(true);
    const nextPage = pagination.page + 1;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchases/getUserPurchases?purchaseType=assets&page=${nextPage}&limit=10`,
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

    const loadMoreTrigger = document.getElementById('load-more-trigger');
    if (loadMoreTrigger) {
      observer.observe(loadMoreTrigger);
    }

    return () => {
      if (loadMoreTrigger) {
        observer.unobserve(loadMoreTrigger);
      }
    };
  }, [loadMorePurchases, isLoadingMore, pagination.hasNextPage]);

  const handleCardClick = (purchase: Purchase) => {
    setShowAllDescription(purchase);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <>
      <Loader />
      <div className="mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-0 md:mb-4 ml-2">
          <div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl text-left text-foreground">
              Product Purchases
            </h1>
            <p className="text-muted-foreground mt-2">
              Total Purchases: {pagination.totalDocs} 
            </p>
          </div>
        </div>

        {purchases.length === 0 ? (
          <div className="text-center mt-20 mb-20 text-muted-foreground">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Tag className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg">No purchases available</p>
              <Link
                href="/marketplace?displayProducts=true"
                className="text-sm font-medium text-primary hover:text-primary/80 transition"
              >
                Start Shopping →
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 py-4 sm:py-6">
              {purchases.map((purchase: any) => (
                <div
                  key={purchase.id}
                  className=" border border-border p-4 sm:p-6 rounded-lg 
                 shadow-sm hover:shadow-md cursor-pointer 
                 transition-all duration-300 h-full flex flex-col
                 hover:border-primary/30 mx-3 sm:mx-2"
                  onClick={() => handleCardClick(purchase)}
                >
                  <div className="space-y-3 sm:space-y-4 text-foreground flex-1">
                    {/* Product Name */}
                    <div>
                      <p className="text-sm font-semibold text-secondary-foreground mb-1">
                        Product
                      </p>
                      <p className="text-base sm:text-lg font-medium line-clamp-2">
                        {purchase?.product?.name}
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
                          <div className="flex items-center">
                            {purchase.product.price === 0 ? (
                              <span className="text-green-200 mr-1">Free</span>
                            ) : (
                              <>
                                <p className="text-xs sm:text-sm text-muted-foreground font-semibold text-green-600 mr-2">
                                  {purchase.product.price}
                                </p>
                                <Image
                                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                  alt="Coin"
                                  width={23}
                                  height={23}
                                />
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Download Button */}
                    <div 
                      className="pt-2 sm:pt-3 mt-auto"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <DownloadButton
                        productFiles={purchase.product.product_files}
                        product={purchase.product}
                        userId={user.id}
                        type="product"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Section */}
            {pagination.hasNextPage && (
              <div id="load-more-trigger" className="flex justify-center items-center py-6 sm:py-8">
                <div className="flex flex-col items-center gap-3 sm:gap-4">
                  {isLoadingMore && (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm sm:text-base">
                      <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                      Loading more purchases...
                    </div>
                  )}
                  {!isLoadingMore && (
                    <Button
                      variant="outline"
                      onClick={loadMorePurchases}
                      className="text-sm px-4 py-2 h-auto"
                    >
                      Load More ({purchases.length} of {pagination.totalDocs})
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* All loaded message */}
            {!pagination.hasNextPage && purchases.length > 0 && (
              <div className="text-center py-6 sm:py-8 text-muted-foreground text-sm sm:text-base">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                    <span className="text-sm sm:text-base">✓</span>
                  </div>
                  <p>All purchases loaded</p>
                  <p className="text-xs sm:text-sm text-muted-foreground/70">
                    Showing {purchases.length} of {pagination.totalDocs}{" "}
                    purchases
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Continue shopping */}
        <div className="mt-6 sm:mt-8 text-center sm:text-right px-4 sm:px-0">
          <Link
            href="/marketplace?displayProducts=true"
            className="inline-flex items-center gap-1 sm:gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            Continue Shopping
            <span className="text-base">→</span>
          </Link>
        </div>
      </div>

      {/* Modal - keep your existing modal code */}
      {showAlldescription && (
  <SpaceModal
    title="Purchase Details"
    description=""
    isOpen={true}
    onClose={() => {
      setShowAllDescription(null);
    }}
  >
    <div className="space-y-4 sm:space-y-6 py-2 pb-4 text-foreground mx-2 sm:mx-1">
      {/* Product Header */}
      <div>
        <h3 className="text-xl sm:text-2xl font-bold text-foreground">
          {showAlldescription?.product?.name}
        </h3>
        <div className="flex items-center mt-1">
          {showAlldescription.product.price === 0 ? (
            <span className="text-green-200 mr-1">Free</span>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-muted-foreground font-semibold text-green-600 mr-2">
                {showAlldescription.product.price}
              </p>
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Coin"
                width={20}
                height={20}
                className="w-5 h-5 sm:w-6 sm:h-6"
              />
            </>
          )}
        </div>
      </div>

      {/* Purchase Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
        <div className="space-y-1">
          <p className="font-semibold text-secondary-foreground text-xs sm:text-sm">
            Purchase ID
          </p>
          <p className="flex items-center gap-2 text-xs sm:text-sm">
            {showAlldescription.id}
          </p>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-secondary-foreground text-xs sm:text-sm">
            Purchased Date
          </p>
          <p className="flex items-center mt-1 gap-2 text-xs sm:text-sm">
            <Calendar className="w-4 h-4" />
            {formatDate(showAlldescription.createdAt)}
          </p>
        </div>
        
      </div>

      {/* Description */}
      <div>
        <p className="font-semibold text-secondary-foreground mt-2 mb-1 text-sm sm:text-base">
          Description
        </p>
<p className="text-muted-foreground text-xs sm:text-sm leading-relaxed bg-muted/30 p-3 sm:p-4 rounded-lg">
  {truncateDescription(showAlldescription?.product?.description)}
</p>
      </div>

      {/* Action Buttons */}
      <div className="pt-3 flex items-center justify-end gap-3">
        <Button
          className="mt-4  text-xs sm:text-sm px-3 py-2 h-auto"
          variant="outline"
          onClick={() => setShowAllDescription(null)}
        >
          Close
        </Button>
        <div onClick={(e) => e.stopPropagation()}>
          <DownloadButton
            productFiles={showAlldescription.product.product_files}
            product={showAlldescription.product}
            userId={user.id}
            type="product"
          />
        </div>
      </div>
    </div>
  </SpaceModal>
)}
    </>
  );
};

export default PurchaseProduct;