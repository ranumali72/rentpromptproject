"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { debounce } from "lodash";
import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

import GlobalCard from "@/app/card"; // New global card component
import { useMyLikes, getCachedLikeCount } from "@/hooks/useMyLikes";
import { useUser } from "@/app/context/UserContext";
import { useGuestCountry } from "@/app/hooks/use-guest-country";
import { guestCurrencyForCountry } from "@/lib/utils/guestCurrency";

interface RentReelProps {
  href?: string;
  query: TQueryValidator;
  sort?: string;
  model?: string;
  category?: string;
  tags?: string;
  className?: string;
  user: User | null;
  rentReelFilterCriteria: any;
  paginate?: boolean;
  itemsPerPage?: number;
  isProduct?: boolean;
  preserveWrapperSizing?: boolean;
  onDataLoad?: (count: number) => void;
}

function serializeRequestParams(params: Record<string, unknown>) {
  return JSON.stringify(params);
}

const RentReel: React.FC<RentReelProps> = ({
  query,
  sort,
  model,
  category,
  tags,
  className,
  user,
  rentReelFilterCriteria,
  paginate = false,
  itemsPerPage = 12,
  isProduct = false,
  preserveWrapperSizing = false,
  onDataLoad,
}) => {
  // Guest price localization (display-only): same mechanism as the Product
  // Slug Page (lib/utils/guestCurrency.ts) — India → INR, elsewhere → USD,
  // logged-in users keep the Joule price.
  const { user: contextUser } = useUser();
  const isGuest = !(contextUser || user);
  const visitorCountry = useGuestCountry(isGuest);
  const guestCurrency = guestCurrencyForCountry(visitorCountry);

  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<{ items: any[] } | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [noMoreData, setNoMoreData] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const lastItemRef = useRef<HTMLDivElement>(null);
  
  // Track like updates locally to persist the state across re-fetches
  const [localLikeUpdates, setLocalLikeUpdates] = useState<Record<string, { count: number; isLiked: boolean }>>({});
  
  // Track abort controller to cancel previous requests
  const abortControllerRef = useRef<AbortController | null>(null);
  
  // Track latest request ID to prevent race conditions
  const latestRequestIdRef = useRef<number>(0);
  
  // Track previous filter key to detect filter changes
  const prevFilterKeyRef = useRef<string>('');

  const requestKey = useMemo(
    () =>
      serializeRequestParams({
        ...query,
        sort,
        model,
        category,
        tags,
        ...rentReelFilterCriteria,
      }),
    [category, model, query, rentReelFilterCriteria, sort, tags]
  );

  const fetchRapps = useCallback(async (queryParams: any, pageToFetch: number, limit: number) => {
    // Cancel previous request if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    // Create new abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    
    // Generate unique request ID
    const requestId = ++latestRequestIdRef.current;
    
    setIsLoading(true);

    try {
      const params = new URLSearchParams();
      params.append("page", pageToFetch.toString());
      params.append("limit", limit.toString());
      const sortValue = Array.isArray(queryParams.sort)
        ? queryParams.sort[0]
        : queryParams.sort;
      if (typeof sortValue === "string" && sortValue && sortValue !== "all") {
        params.append("sort", sortValue);
      }

      const filters = Object.entries(queryParams).reduce<Record<string, string[]>>(
        (acc, [key, rawValue]) => {
          if (["page", "limit", "sort", "offset"].includes(key)) {
            return acc;
          }

          const values = Array.isArray(rawValue) ? rawValue : rawValue != null ? [rawValue] : [];
          const normalizedValues = values
            .map((value) => String(value).trim())
            .filter((value) => value && value !== "all");

          if (normalizedValues.length) {
            acc[key] = normalizedValues;
          }

          return acc;
        },
        {}
      );

      Object.entries(filters).forEach(([key, values]) => {
        values.forEach((value) => {
          if (value && value !== "all") {
            if (isProduct) {
              params.append(key, value);
            } else {
              params.append(`filters[${key}]`, value);
            }
          }
        });
      });

      const queryString = params.toString();
      const url = isProduct
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-all-products?${queryString}`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-all-apps?${queryString}`;

      const { data } = await axios.get(url, {
        headers: {
          "Content-Type": "application/json",
        },
        signal: abortController.signal,
      });

      // Only update state if this is still the latest request
      if (requestId === latestRequestIdRef.current) {
        if (data && data.items) {
          if (pageToFetch === 1 && onDataLoad) {
            onDataLoad(data.items.length);
          }

          setData((prevData) => {
            if (pageToFetch === 1) {
              return { items: data.items };
            } else {
              const existingItems = prevData?.items || [];
                const newItems = data.items.filter(
                  (newItem: any) =>
                    !existingItems.some(
                      (existingItem: any) => existingItem.id === newItem.id
                    )
                );
                return { items: [...existingItems, ...newItems] };
              }
            });

          setHasMore(data.nextPage !== null);
          setNoMoreData(data.items.length < limit);
        } else {
          if (pageToFetch === 1 && onDataLoad) {
            onDataLoad(0);
          }
          setHasMore(false);
          setNoMoreData(true);
        }
      }
    } catch (error: any) {
      // Don't update state if request was aborted
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        return;
      }
      
      // Only update state if this is still the latest request
      if (requestId === latestRequestIdRef.current) {
        if (pageToFetch === 1 && onDataLoad) {
          onDataLoad(0);
        }
        console.error('Error fetching rental items:', error.response?.data || error.message);
        setHasMore(false);
        setNoMoreData(true);
      }
    } finally {
      // Only update loading state if this is still the latest request
      if (requestId === latestRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [isProduct]);

  // Combined effect to reset state and fetch data when filters change
  useEffect(() => {
    const isFilterChange =
      prevFilterKeyRef.current !== requestKey && prevFilterKeyRef.current !== '';
    
    if (isFilterChange) {
      // Clear data immediately to prevent showing stale data
      setData(null);
      setHasMore(true);
      setNoMoreData(false);

      if (page !== 1) {
        prevFilterKeyRef.current = requestKey;
        setPage(1);
        return;
      }
    }
    
    prevFilterKeyRef.current = requestKey;

    const queryParams = JSON.parse(requestKey);
    fetchRapps(queryParams, page, itemsPerPage);
  }, [
    requestKey,
    fetchRapps,
    page,
    itemsPerPage,
  ]);

  useEffect(() => {
    if (!paginate) return;

    if (isLoading) return;
    if (!hasMore) return;

    const debouncedSetPage = debounce((newPage) => {
      setPage(newPage);
    }, 200);

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        debouncedSetPage(page + 1);
      }
    });

    if (lastItemRef.current) {
      observer.current.observe(lastItemRef.current);
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
      debouncedSetPage.cancel();
    };
  }, [
    isLoading,
    hasMore,
    paginate,
    page,
  ]);

  const rentProducts = data?.items || [];

  // Per-user liked state. The collection depends on whether this reel renders
  // products or apps. Fetched from the uncached my-likes endpoint.
  const likedSet = useMyLikes(
    isProduct ? "products" : "rapps",
    rentProducts.map((p: any) => p?.id)
  );

  // Show skeleton loaders on initial load
  let map: (Rapp | null)[] = [];
  if (rentProducts && rentProducts.length) {
    map = rentProducts;
  } else if (isLoading && page === 1) {
    map = new Array<null>(itemsPerPage).fill(null);
  }

  if (!rentProducts.length && !isLoading && page === 1) {
    return (
      <div className="flex w-full col-span-full flex-col items-center justify-center pt-16 pb-8 px-4 text-center">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-2 opacity-60">
          {/* Background circle */}

          {/* Funnel/Filter shape */}
          <path d="M30 36h60l-24 28v20l-12-6V64L30 36Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none" className="text-muted-foreground"/>
          <path d="M30 36h60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
          {/* X mark over the funnel */}
          <circle cx="82" cy="38" r="14" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="1.5" className="text-border"/>
          <path d="M76 32l12 12M88 32L76 44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
          {/* Small dots to indicate items */}
          <circle cx="48" cy="78" r="3" fill="currentColor" className="text-border"/>
          <circle cx="60" cy="84" r="3" fill="currentColor" className="text-border"/>
          <circle cx="72" cy="78" r="3" fill="currentColor" className="text-border"/>
        </svg>
        <p className="text-base font-semibold text-foreground/70 mb-1">No results found</p>
        <p className="text-sm text-muted-foreground">No items match your filters. Try adjusting or resetting them.</p>
      </div>
    );
  }

  return (
    <>
      {map.map((rentProduct, i) => {
        const wrapperStyle = preserveWrapperSizing
          ? {
              minWidth: 0,
              flex: "0 0 auto",
            }
          : {
              maxWidth: "100%",
              minWidth: 0,
              flex: "1 1 auto",
            };

        if (!rentProduct) {
          return (
            <div
              key={`rapp-skeleton-${i}`}
              className={cn(
                preserveWrapperSizing ? "flex flex-col" : "flex w-full flex-col",
                className
              )}
              style={wrapperStyle}
            >
              <div className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50" />
            </div>
          );
        }

        // Process rentProduct images
        const validUrls = (rentProduct?.images ?? [])
          .map((entry: any) => {
            if (!entry) return null;
            if (typeof entry === "string") return entry;

            if (typeof entry?.url === "string") return entry.url;
            if (typeof entry?.image === "string") return entry.image;

            const imageObj = entry?.image;
            if (typeof imageObj?.url === "string") return imageObj.url;

            const sizes = imageObj?.sizes ?? entry?.sizes;
            const sizeUrl =
              sizes?.card?.url ?? sizes?.thumbnail?.url ?? sizes?.preview?.url;
            if (typeof sizeUrl === "string") return sizeUrl;

            return null;
          })
          .filter(
            (url: any): url is string =>
              typeof url === "string" && url.length > 0
          );

        // Process creator data
        const creatorData =
          typeof rentProduct.creator === "object" && rentProduct.creator
            ? {
                user_name: rentProduct.creator.user_name,
                id: rentProduct.creator.id,
              }
            : undefined;

        // Process tags data
        const tagsData = rentProduct.tags
          ?.map((tag: any) =>
            typeof tag === "string" ? tag : tag?.name || tag?.value
          )
          .filter(Boolean) as string[];

        const modelNameValue =
          typeof rentProduct.model === "object"
            ? rentProduct.model?.name
            : rentProduct.model;

        const rentProductData = rentProduct as any;

        // Get likes count - backend returns likes_length or likesCount
        const resolvedLikesCount =
          rentProductData.likes_length ?? rentProductData.likesCount ?? 0;

        const ratingsArray = Array.isArray(rentProduct.userRatings)
          ? rentProduct.userRatings.filter(Boolean)
          : [];

        const derivedRating = (() => {
          if (
            typeof rentProduct.rating === "number" &&
            rentProduct.rating > 0
          ) {
            return rentProduct.rating;
          }
          if (typeof rentProduct.rating === "string") {
            const parsed = Number(rentProduct.rating);
            if (Number.isFinite(parsed) && parsed > 0) {
              return parsed;
            }
          }
          if (!ratingsArray.length) return undefined;
          const total = ratingsArray.reduce((sum: number, entry: any) => {
            if (!entry) return sum;
            const ratingValue =
              typeof entry === "number"
                ? entry
                : typeof entry === "object" && entry !== null
                ? Number(entry.rating ?? 0)
                : 0;
            return sum + (Number.isFinite(ratingValue) ? ratingValue : 0);
          }, 0);
          const average = total / ratingsArray.length;
          return average > 0 ? average : undefined;
        })();

        // Apply local like updates if they exist for this product, otherwise
        // prefer the shared like-count override (set after a like on a detail
        // page; survives back-navigation past the CDN-cached list count), then
        // fall back to the cached list count and the my-likes liked set.
        const localUpdate = localLikeUpdates[rentProduct.id];
        const finalLikesCount = localUpdate
          ? localUpdate.count
          : getCachedLikeCount(isProduct ? "products" : "rapps", rentProduct.id) ??
            resolvedLikesCount;
        const finalIsLiked = localUpdate
          ? localUpdate.isLiked
          : likedSet.has(String(rentProduct.id));

        // Handler for when like state changes
        const handleLikeChange = (newCount: number, newIsLiked: boolean) => {
          setLocalLikeUpdates((prev) => ({
            ...prev,
            [rentProduct.id]: { count: newCount, isLiked: newIsLiked },
          }));
        };

        return (
          <div
            key={`rapp-${i}`}
            className={cn(
              preserveWrapperSizing ? "flex flex-col" : "flex w-full flex-col",
              className
            )}
            style={wrapperStyle}
          >
            <GlobalCard
              // key={`rapp-${i}`}
              id={rentProduct.id}
              isProd={true}
              isAiApp={!isProduct}
              name={rentProduct.name}
              description={rentProduct.description}
              totalCost={rentProduct.totalCost}
              price={rentProduct.price}
              costPerSecond={rentProduct.costPerSecond}
              commission={rentProduct.commission}
              settings={rentProduct.settings}
              appCost={rentProduct.appCost}
              images={rentProduct?.images}
              modelType={rentProduct.modelType}
              modelName={modelNameValue}
              isFeatured={rentProduct.isFeatured}
              likes={finalLikesCount}
              isLiked={finalIsLiked}
              rating={derivedRating}
              href={
                isProduct
                  ? `/product/${rentProduct.slug}`
                  : `/ai-apps/${rentProduct.slug}`
              }
              user={user}
              isGuest={isGuest}
              guestCurrency={guestCurrency}
              creator={creatorData}
              createdAt={rentProduct.createdAt}
              tags={tagsData}
              // profilecard={true}
              productCard={true}
              className=""
              onLikeChange={handleLikeChange}
              productCategory={
                isProduct ? (rentProduct as any).productCategory : undefined
              }
              listingCategory={
                isProduct ? (rentProduct as any).listingCategory : undefined
              }
            />
          </div>
        );
      })}

      {paginate && isLoading && page > 1 && (
        Array.from({ length: 4 }).map((_, i) => (
          <div
            key={`rapp-skeleton-more-${i}`}
            className={cn(
              preserveWrapperSizing ? "flex flex-col" : "flex w-full flex-col",
              className
            )}
            style={preserveWrapperSizing ? { minWidth: 280, flex: "0 0 auto" } : { maxWidth: "100%", minWidth: 0, flex: "1 1 auto" }}
          >
            <div className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50" />
          </div>
        ))
      )}

      {paginate && hasMore && !isLoading && (
        <div ref={lastItemRef} className={cn(preserveWrapperSizing ? "w-10 flex-shrink-0" : "col-span-full h-10")} />
      )}

      {paginate && noMoreData && !preserveWrapperSizing && (
        <div className="col-span-full w-full">
          <div className="flex justify-center items-center py-4">
            <p className="text-muted-foreground text-sm">No more apps to load.</p>
          </div>
        </div>
      )}
    </>
  );
};

export default React.memo(RentReel);
