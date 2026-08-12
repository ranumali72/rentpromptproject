"use client";
import React, { useState, useEffect, useCallback } from "react";
import DownloadButton from "@/app/(mainapp)/thank-you/DownloadButton";
import Loader from "@/components/Loader";
import Link from "next/link";
import { Purchase } from "@/server/payload-types";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, Tag, Package, Hash, ArrowRight } from "lucide-react";
import Image from "next/image";
// Single source of truth for "what did this product purchase cost" — was previously hand-copied at each of the 4 call sites.
const getProductPrice = (purchase: any): number | undefined =>
  purchase?.amountPaid ?? purchase?.product?.price;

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
        {/* Section header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-sm font-semibold text-primary ring-1 ring-inset ring-primary/20">
            <Package className="h-4 w-4" />
            {pagination.totalDocs} {pagination.totalDocs === 1 ? "product" : "products"}
          </span>
          <Link
            href="/marketplace?displayProducts=true"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Continue shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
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
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/40 p-5 shadow-sm backdrop-blur-sm transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/20"
                  onClick={() => handleCardClick(purchase)}
                >
                  {/* Hover accents */}
                  <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.06] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  <div className="relative flex flex-1 flex-col text-foreground">
                    {/* Top row: label + price */}
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        <Package className="h-3 w-3" />
                        Product
                      </span>
                      {getProductPrice(purchase) ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-secondary/60 px-2.5 py-1 text-xs font-semibold text-foreground">
                          {getProductPrice(purchase)}
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={16}
                            height={16}
                            className="h-4 w-4"
                          />
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                          Free
                        </span>
                      )}
                    </div>

                    {/* Product Name */}
                    <h3 className="line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-lg">
                      {purchase?.product?.name}
                    </h3>

                    {/* Meta */}
                    <div className="mt-4 space-y-2.5 border-t border-border/50 pt-4 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          Purchased
                        </span>
                        <span className="font-medium text-foreground/90">
                          {formatDate(purchase.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Hash className="h-3.5 w-3.5" />
                          Order ID
                        </span>
                        <span className="max-w-[55%] truncate rounded bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          {purchase.id.substring(0, 10)}…
                        </span>
                      </div>
                    </div>

                    {/* Download Button */}
                    <div
                      className="mt-auto pt-5"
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
          {getProductPrice(showAlldescription) ? (
            <>
              <p className="text-xs sm:text-sm text-muted-foreground font-semibold text-green-600 mr-2">
                {getProductPrice(showAlldescription)}
              </p>
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Coin"
                width={20}
                height={20}
                className="w-5 h-5 sm:w-6 sm:h-6"
              />
            </>
          ) : (
            <span className="text-green-200 mr-1">Free</span>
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