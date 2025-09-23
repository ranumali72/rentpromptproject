"use client";

import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import { debounce } from "lodash";
import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import { Loader2 } from "lucide-react";

// const RentListing = dynamic(() => import("./ui/rentListing"), { ssr: false }); // Commented out old component
import GlobalCard from "@/app/card"; // New global card component

interface RentReelProps {
  query: TQueryValidator;
  className?: string;
  user: User | null;
  rentReelFilterCriteria: any;
  paginate?: boolean;
  itemsPerPage?: number;
}

const RentReel: React.FC<RentReelProps> = ({
  query,
  className,
  user,
  rentReelFilterCriteria,
  paginate = false,
  itemsPerPage = 10,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<{ items: Rapp[] } | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [noMoreData, setNoMoreData] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const lastItemRef = useRef<HTMLDivElement>(null);

  const fetchRapps = async (queryParams: any, pageToFetch: number, limit: number) => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams();
      params.append('page', pageToFetch.toString());
      params.append('limit', limit.toString());
      if (queryParams.sort && queryParams.sort !== "all") {
        params.append('sort', queryParams.sort);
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
      });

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
    } catch (error: any) {
      console.error('Error fetching rental items:', error.response?.data || error.message);
      setHasMore(false);
      setNoMoreData(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setData(null);
    setHasMore(true);
    setNoMoreData(false);
    setPage(1);
  }, [rentReelFilterCriteria]);

    const rentProducts = data?.items || [];

    // if (isLoading && page === 1) {
    //     return (
    //         <div className="flex justify-center items-center min-h-[200px] ">
    //             <p>Loading...</p>
    //         </div>
    //     );
    // }

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
      debouncedSetPage.cancel();
    };
  }, [isLoading, hasMore, paginate, page]);

  const rentProducts = data?.items || [];

  if (!data?.items && !isLoading) {
    return (
        <>
            {rentProducts.map((rentProduct, i) => {
                if (!rentProduct) {
                    return (
                        <div
                            key={`product-placeholder-${i}`}
                            className="w-full h-[350px] bg-gray-200 animate-pulse rounded-lg"
                        />
                    )
                }

                // Process rentProduct images
                const validUrls = rentProduct?.images
                    ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
                    .filter(Boolean) as string[]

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

                return (
                    <div key={`rapp-${i}`} className={className}>
                    <GlobalCard
                        // key={`rapp-${i}`}
                        id={rentProduct.id}
                        isProd={true}
                        name={rentProduct.name}
                        description={rentProduct.description}
                        totalCost={rentProduct.totalCost}
                        price={rentProduct.price}
                        images={validUrls}
                        modelType={rentProduct.modelType}
                        // modelName={typeof rentProduct.model === 'object' ? rentProduct.model?.name : rentProduct.model || ""}
                        modelName={typeof rentProduct.model === 'object' ? rentProduct.model?.name : rentProduct.modelName}
                        isFeatured={rentProduct.isFeatured}
                        likes={rentProduct.likes?.length || 0}
                        likes_user_id={rentProduct.likes?.map((like: any) => like.user) || []}
                        rating={rentProduct.rating}
                        href={`/ai-apps/${rentProduct.slug}`}
                        user={user}
                        creator={creatorData}
                        createdAt={rentProduct.createdAt}
                        tags={tagsData}
                        className=""
                    />
                    </div>
                )
            })}
            
            {paginate && hasMore && (
               <div className="col-span-full"> 
               <div className="flex justify-center items-center py-4">
                 <Loader2 className="h-8 w-8 spin-animation font-normal" />
               </div>
             </div>
            )}
            {paginate && hasMore && !isLoading && !noMoreData && (
                <div ref={lastItemRef} className="h-1" />
            )}
            {paginate && noMoreData &&(
                <div className="col-span-full">
                <div className="flex justify-center items-center py-4">
                    <p>No more app to fetch.</p>
                </div>
                </div>
            )}
        </>
    );
  }

  return (
    <>
      {rentProducts.map((rentProduct: Rapp, i: number) => (
        <React.Suspense
          key={`product-placeholder-${rentProduct?.id}`}
          fallback={
            <div className="bg-gray-200 animate-pulse rounded-md h-48 w-full lg:w-72 inline-block mr-2" />
          }
        >
          <RentListing
            rentproduct={rentProduct}
            index={i}
            className={className}
            user={user}
          />
        </React.Suspense>
      ))}

      {paginate && !noMoreData && (
        <div className="col-span-full">
          <div className="flex justify-center items-center py-4">
            <Loader2 className="h-8 w-8 spin-animation font-normal" />
          </div>
        </div>
      )}
      {paginate && hasMore && !isLoading && !noMoreData && (
        <div ref={lastItemRef} className="h-1" />
      )}
      {paginate && noMoreData && (
        <div className="col-span-full">
          <div className="flex justify-center items-center py-4">
            <p>No more apps to fetch.</p>
          </div>
        </div>
      )}
    </>
  );
};

export default React.memo(RentReel);