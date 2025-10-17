"use client";
import React, { useState, useEffect, useCallback } from "react";
import DownloadButton from "@/app/(mainapp)/thank-you/DownloadButton";
import Loader from "@/components/Loader";
import Link from "next/link";
import { Purchase } from "@/server/payload-types";
import { SpaceModal } from "@/components/SpaceModal";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, Tag, Download, ExternalLink } from "lucide-react";

const PurchaseProduct = ({ user, purchases }: any) => {
  const [showAlldescription, setShowAllDescription] = useState(null);
  const [displayedPurchases, setDisplayedPurchases] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  const itemsPerPage = 10;

  // Load initial purchases
  useEffect(() => {
    if (purchases && purchases.length > 0) {
      const initialPurchases = purchases.slice(0, itemsPerPage);
      setDisplayedPurchases(initialPurchases);
    }
  }, [purchases]);

  // Load more purchases for infinite scroll
  const loadMorePurchases = useCallback(() => {
    if (isLoading) return;
    
    setIsLoading(true);
    const nextPage = currentPage + 1;
    const startIndex = 0;
    const endIndex = nextPage * itemsPerPage;
    
    setTimeout(() => {
      const newPurchases = purchases.slice(startIndex, endIndex);
      setDisplayedPurchases(newPurchases);
      setCurrentPage(nextPage);
      setIsLoading(false);
    }, 300);
  }, [currentPage, purchases, isLoading]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading) {
          const totalLoaded = currentPage * itemsPerPage;
          if (totalLoaded < purchases.length) {
            loadMorePurchases();
          }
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
  }, [currentPage, isLoading, purchases?.length, loadMorePurchases]);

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

  const truncateId = (id: string) => {
    return `${id.substring(0, 8)}...${id.substring(id.length - 6)}`;
  };

  const hasMorePurchases = displayedPurchases.length < (purchases?.length || 0);

  return (
    <>
      <Loader />
      <div className="mx-auto lg:px-6 pt-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl text-left text-foreground">
              Product Purchases
            </h1>
            <p className="text-muted-foreground mt-2">
             Total Purchases : {purchases?.length || 0} 
            </p>
          </div>
        </div>

        {!purchases || purchases.length === 0 ? (
          <div className="text-center mt-20 mb-20 text-muted-foreground">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Tag className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg">No purchases available</p>
              <Link
                href="/"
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
    {displayedPurchases.map((purchase: any) => (
      <div
        key={purchase.id}
        className="bg-card border border-border p-4 sm:p-6 rounded-lg 
                   shadow-sm hover:shadow-md cursor-pointer 
                   transition-all duration-300 h-full flex flex-col
                   hover:border-primary/30"
        onClick={() => handleCardClick(purchase)}
      >
        <div className="space-y-3 sm:space-y-4 text-foreground flex-1">
          {/* Product Name - First for better hierarchy */}
          <div>
            <p className="text-sm font-semibold text-secondary-foreground mb-1">
              Product
            </p>
            <p className="text-base sm:text-lg font-medium line-clamp-2">
              {purchase?.product?.name}
            </p>
          </div>

          {/* Purchase Details - Compact layout */}
          <div className="space-y-2">
            {/* Purchase ID */}
            <div>
              <p className="text-xs font-semibold text-secondary-foreground mb-1">
                Purchase ID
              </p>
              <p className="text-xs font-mono bg-muted/50 px-2 py-1 rounded truncate">
                {purchase.id.substring(0, 16)}...
              </p>
            </div>

            {/* Date and Price in row */}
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
                <p className="text-xs sm:text-sm text-muted-foreground font-semibold text-green-600">
                  {formatPrice(purchase.product.price || 0)}
                </p>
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

  {/* Infinite Scroll Loader */}
  {hasMorePurchases && (
    <div id="load-more-trigger" className="flex justify-center items-center py-6 sm:py-8">
      <div className="flex flex-col items-center gap-3 sm:gap-4">
        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground text-sm sm:text-base">
            <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
            Loading more purchases...
          </div>
        )}
        {!isLoading && (
          <Button
            variant="outline"
            onClick={loadMorePurchases}
            className="text-sm px-4 py-2 h-auto"
          >
            Load More
          </Button>
        )}
      </div>
    </div>
  )}

  {/* Show message when all purchases are loaded */}
  {!hasMorePurchases && displayedPurchases.length > 0 && (
    <div className="text-center py-6 sm:py-8 text-muted-foreground text-sm sm:text-base">
      <div className="flex flex-col items-center gap-2">
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
          <span className="text-sm sm:text-base">✓</span>
        </div>
        <p>All purchases loaded</p>
        <p className="text-xs sm:text-sm text-muted-foreground/70">
          {displayedPurchases.length} purchases total
        </p>
      </div>
    </div>
  )}

  {/* Continue shopping */}
  <div className="mt-6 sm:mt-8 text-center sm:text-right px-4 sm:px-0">
    <Link
      href="/"
      className="inline-flex items-center gap-1 sm:gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
    >
      Continue Shopping
      <span className="text-base">→</span>
    </Link>
  </div>
</>
        )}
      </div>

      {/* Modal */}
      {showAlldescription && (
        <SpaceModal
          title="Purchase Details"
          description=""
          isOpen={true}
          onClose={() => {
            setShowAllDescription(null);
          }}
        >
          <div className="space-y-6 py-2 pb-4 text-foreground">
            <div>
              <h3 className="text-2xl font-bold text-foreground">
                {showAlldescription?.product?.name}
              </h3>
              <p className="text-lg text-primary font-semibold mt-2">
                {formatPrice(showAlldescription.product.price || 0)}
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="font-semibold text-secondary-foreground">Purchase ID</p>
                <p className="font-mono text-xs bg-muted p-2 rounded">{showAlldescription.id}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-secondary-foreground">Purchased Date</p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {formatDate(showAlldescription.createdAt)}
                </p>
              </div>
              {showAlldescription.product.category && (
                <div className="space-y-1">
                  <p className="font-semibold text-secondary-foreground">Category</p>
                  <p className="flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    {showAlldescription.product.category}
                  </p>
                </div>
              )}
            </div>

            <div>
              <p className="font-semibold text-secondary-foreground mb-3">Description</p>
              <p className="text-muted-foreground text-sm leading-relaxed bg-muted/30 p-4 rounded-lg">
                {showAlldescription?.product?.description || "No description available."}
              </p>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3">
              <Button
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