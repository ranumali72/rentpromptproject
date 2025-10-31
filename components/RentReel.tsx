"use client";

import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import { debounce } from "lodash";
import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// const RentListing = dynamic(() => import("./ui/rentListing"), { ssr: false }); // Commented out old component
import GlobalCard from "@/app/card"; // New global card component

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
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<{ items: Rapp[] } | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [noMoreData, setNoMoreData] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const lastItemRef = useRef<HTMLDivElement>(null);
  
  // Track like updates locally to persist the state
  const [localLikeUpdates, setLocalLikeUpdates] = useState<Record<string, { count: number; userIds: string[] }>>({});
  
  // Track abort controller to cancel previous requests
  const abortControllerRef = useRef<AbortController | null>(null);
  
  // Track latest request ID to prevent race conditions
  const latestRequestIdRef = useRef<number>(0);
  
  // Track previous filter key to detect filter changes
  const prevFilterKeyRef = useRef<string>('');

  const fetchRapps = async (queryParams: any, pageToFetch: number, limit: number) => {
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
      params.append('page', pageToFetch.toString());
      params.append('limit', limit.toString());
      const sortValue = Array.isArray(queryParams.sort)
        ? queryParams.sort[0]
        : queryParams.sort;
      if (typeof sortValue === "string" && sortValue && sortValue !== "all") {
        params.append('sort', sortValue);
      }

      const filters = {
        category: Array.isArray(queryParams.category) ? queryParams.category : queryParams.category ? [queryParams.category] : [],
        price: Array.isArray(queryParams.price) ? queryParams.price : queryParams.price ? [queryParams.price] : [],
        product_type: Array.isArray(queryParams.product_type) ? queryParams.product_type : queryParams.product_type ? [queryParams.product_type] : [],
        name: Array.isArray(queryParams.name) ? queryParams.name : queryParams.name ? [queryParams.name] : [],
        model: Array.isArray(queryParams.model) ? queryParams.model : queryParams.model ? [queryParams.model] : [],
        tags: Array.isArray(queryParams.tags) ? queryParams.tags : queryParams.tags ? [queryParams.tags] : [],
        generationType: Array.isArray(queryParams.generationType) ? queryParams.generationType : queryParams.generationType ? [queryParams.generationType] : [],
      };

      Object.entries(filters).forEach(([key, values]) => {
        values.forEach((value) => {
          if (value && value !== "all") {
            params.append(`filters[${key}]`, value);
          }
        });
      });

      const queryString = params.toString();
      const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-all-apps?${queryString}`;

      const { data } = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
        },
        signal: abortController.signal,
      });

      // Only update state if this is still the latest request
      if (requestId === latestRequestIdRef.current) {
        if (data && data.items) {
          setData((prevData) => {
            if (pageToFetch === 1) {
              return { items: data.items };
            } else {
              const existingItems = prevData?.items || [];
              const newItems = data.items.filter(
                (newItem: Rapp) => !existingItems.some((existingItem: Rapp) => existingItem.id === newItem.id)
              );
              return { items: [...existingItems, ...newItems] };
            }
          });

          setHasMore(data.nextPage !== null);
          setNoMoreData(data.items.length < limit);
        } else {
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
  };

  // Combined effect to reset state and fetch data when filters change
  useEffect(() => {
    // Reset state immediately when filters change (not page change)
    const filterKey = JSON.stringify({
      rentReelFilterCriteria,
      sort,
      model,
      category,
      tags,
    });
    
    const isFilterChange = prevFilterKeyRef.current !== filterKey && prevFilterKeyRef.current !== '';
    
    if (isFilterChange) {
      // Clear data immediately to prevent showing stale data
      setData(null);
      setHasMore(true);
      setNoMoreData(false);
      setPage(1);
    }
    
    // Update previous filter key
    prevFilterKeyRef.current = filterKey;
    
    // Fetch data
    const baseQuery = {
      ...query,
      sort,
      model,
      category,
      tags,
    };

    const queryParams = {
      ...baseQuery,
      ...rentReelFilterCriteria,
    };

    fetchRapps(queryParams, page, itemsPerPage);
  }, [
    JSON.stringify(query),
    JSON.stringify(rentReelFilterCriteria),
    sort,
    model,
    category,
    tags,
    page,
    itemsPerPage,
  ]);

    useEffect(() => {
        if (!paginate) return;

        if (isLoading) return;
        if (!hasMore) return;

        const debouncedSetPage = debounce((newPage) => {
            setPage(newPage);
            fetchRapps({ ...query, sort, model, category, tags, ...rentReelFilterCriteria }, newPage, itemsPerPage);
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
    }, [isLoading, hasMore, paginate, query, sort, model, category, tags, rentReelFilterCriteria, itemsPerPage, page]);

    const rentProducts = data?.items || [];
    
    // Show skeleton loaders on initial load
    let map: (Rapp | null)[] = [];
    if (rentProducts && rentProducts.length) {
        map = rentProducts;
    } else if (isLoading && page === 1) {
        map = new Array<null>(itemsPerPage).fill(null);
    }

    if (!rentProducts.length && !isLoading && page === 1) {
        return (
            <div className="text-center text-white py-6">
                No items available, try another filter.
            </div>
        );
    }

    return (
        <>
            {map.map((rentProduct, i) => {
                if (!rentProduct) {
                    return (
                        <div
                            key={`rapp-skeleton-${i}`}
                            className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50"
                        />
                    )
                }

                // Process rentProduct images
                const validUrls = (rentProduct?.images ?? [])
                    .map((entry: any) => {
                        if (!entry) return null
                        if (typeof entry === "string") return entry

                        if (typeof entry?.url === "string") return entry.url
                        if (typeof entry?.image === "string") return entry.image

                        const imageObj = entry?.image
                        if (typeof imageObj?.url === "string") return imageObj.url

                        const sizes = imageObj?.sizes ?? entry?.sizes
                        const sizeUrl = sizes?.card?.url ?? sizes?.thumbnail?.url ?? sizes?.preview?.url
                        if (typeof sizeUrl === "string") return sizeUrl

                        return null
                    })
                    .filter((url: any): url is string => typeof url === "string" && url.length > 0)

                // Process creator data
                const creatorData = typeof rentProduct.creator === 'object' && rentProduct.creator
                    ? {
                        user_name: rentProduct.creator.user_name,
                        id: rentProduct.creator.id
                    }
                    : undefined

                // Process tags data
                const tagsData = rentProduct.tags?.map((tag: any) =>
                    typeof tag === 'string' ? tag : tag?.name || tag?.value
                ).filter(Boolean) as string[]

                const modelNameValue =
                  typeof rentProduct.model === 'object'
                    ? rentProduct.model?.name
                    : rentProduct.model;

                // Backend returns likes_user_id, likes_length directly, not nested in likes array
                const rentProductData = rentProduct as any;
                
                // Get likes count - backend returns likes_length or likesCount
                const resolvedLikesCount = rentProductData.likes_length ?? rentProductData.likesCount ?? 0;
                
                // Get user IDs who liked - backend returns likes_user_id as array of user IDs
                const likeUserIds = Array.isArray(rentProductData.likes_user_id) 
                  ? rentProductData.likes_user_id.filter((id: any) => typeof id === 'string' && id.length > 0)
                  : [];

                const ratingsArray = Array.isArray(rentProduct.userRatings)
                  ? rentProduct.userRatings.filter(Boolean)
                  : [];

                const derivedRating = (() => {
                  if (typeof rentProduct.rating === 'number' && rentProduct.rating > 0) {
                    return rentProduct.rating;
                  }
                  if (typeof rentProduct.rating === 'string') {
                    const parsed = Number(rentProduct.rating);
                    if (Number.isFinite(parsed) && parsed > 0) {
                      return parsed;
                    }
                  }
                  if (!ratingsArray.length) return undefined;
                  const total = ratingsArray.reduce((sum: number, entry: any) => {
                    if (!entry) return sum;
                    const ratingValue = typeof entry === 'number'
                      ? entry
                      : typeof entry === 'object' && entry !== null
                        ? Number(entry.rating ?? 0)
                        : 0;
                    return sum + (Number.isFinite(ratingValue) ? ratingValue : 0);
                  }, 0);
                  const average = total / ratingsArray.length;
                  return average > 0 ? average : undefined;
                })();

                // Apply local like updates if they exist for this product
                const localUpdate = localLikeUpdates[rentProduct.id];
                const finalLikesCount = localUpdate ? localUpdate.count : resolvedLikesCount;
                const finalLikeUserIds = localUpdate ? localUpdate.userIds : likeUserIds;

                // Handler for when like state changes
                const handleLikeChange = (newCount: number, newUserIds: string[]) => {
                  setLocalLikeUpdates(prev => ({
                    ...prev,
                    [rentProduct.id]: { count: newCount, userIds: newUserIds }
                  }));
                };

                return (
                    <div
                        key={`rapp-${i}`}
                        className={cn(
                            "flex w-full flex-col",
                            className
                        )}
                        style={{
                            maxWidth: "100%",
                            minWidth: 0,
                            flex: "1 1 auto"
                        }}
                    >
                    <GlobalCard
                        // key={`rapp-${i}`}
                        id={rentProduct.id}
                        isProd={true}
                        isAiApp={true}
                        name={rentProduct.name}
                        description={rentProduct.description}
                        totalCost={rentProduct.totalCost}
                        price={rentProduct.price}
                        images={rentProduct?.images}
                        modelType={rentProduct.modelType}
                        modelName={modelNameValue}
                        isFeatured={rentProduct.isFeatured}
                        likes={finalLikesCount}
                        likes_user_id={finalLikeUserIds}
                        rating={derivedRating}
                        href={`/ai-apps/${rentProduct.slug}`}
                        user={user}
                        creator={creatorData}
                        createdAt={rentProduct.createdAt}
                        tags={tagsData}
                        profilecard={true}
                        className=""
                        onLikeChange={handleLikeChange}
                    />
                    </div>
                )
            })}
            
            {paginate && hasMore && (
               <div className="col-span-full w-full text-center py-4"> 
                 <Loader2 className="h-8 w-8 animate-spin font-normal mx-auto" />
               </div>
            )}
            {paginate && hasMore && !isLoading && !noMoreData && (
                <div ref={lastItemRef} className="h-1" />
            )}
            {paginate && noMoreData &&(
                <div className="w-full">
                <div className="flex justify-center items-center py-4">
                    <p>No more app to fetch.</p>
                </div>
                </div>
            )}
        </>
    );
};

export default React.memo(RentReel);