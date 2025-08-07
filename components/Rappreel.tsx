"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import { debounce } from "lodash";
import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import { Loader2 } from "lucide-react";

const RentListing = dynamic(
  () => import("./ui/rentListing"),
  {
    suspense: true,
    loading: () => (
      <div className="bg-gray-200 animate-pulse rounded-md h-48 w-full lg:w-72 inline-block mr-2" />
    ),
  }
);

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
  itemsPerPage = 10,
}) => {
  const [items, setItems] = useState<Rapp[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver>();
  
  const lastItemRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore]
  );

  const fetchRapps = useCallback(async (pageToFetch: number, queryParams: any) => {
    if (pageToFetch > 1 && isLoading) return; // Prevent multiple concurrent fetches for new pages
    setIsLoading(true);

    try {
      const params = new URLSearchParams();
      params.append('page', pageToFetch.toString());
      params.append('limit', itemsPerPage.toString());

      // Destructure known, non-filter params
      const { sort: qSort, ...filters } = queryParams;

      if (qSort) {
        params.append('sort', qSort);
      }
      
      console.log('Client-side filters to serialize:', filters);

      // Serialize all remaining query params into the `filters[key]` format
      Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        
        const filterValues = Array.isArray(value) ? value : [value];

        filterValues.forEach((v) => {
          if (v !== undefined && v !== null && v !== '') {
            params.append(key, v.toString());
          }
        });
      });

      const queryString = params.toString();
      const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-all-apps?${queryString}`;
      console.log('Request URL:', url);

      const { data } = await axios.get(url);

      if (data && data.items) {
        setItems((prevItems) => (pageToFetch === 1 ? data.items : [...prevItems, ...data.items]));
        setHasMore(data.nextPage !== null);
      } else {
        setHasMore(false);
      }
    } catch (error: any) {
      console.error('Error fetching rapps:', error.response?.data || error.message);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }, [itemsPerPage, isLoading]);
  
  // Effect to reset and fetch on filter change
  useEffect(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    
    const queryParams = {
        ...query,
        ...rentReelFilterCriteria,
        sort,
        model,
        category,
        tags,
    };
    // Clean up undefined/null values
    Object.keys(queryParams).forEach(key => 
        (queryParams[key] === undefined || queryParams[key] === null || queryParams[key] === '') && delete queryParams[key]
    );
    
    fetchRapps(1, queryParams);
  }, [query, sort, model, category, tags, rentReelFilterCriteria]);

  // Effect to fetch more pages for infinite scroll
  useEffect(() => {
    if (page > 1) {
        const queryParams = {
            ...query,
            ...rentReelFilterCriteria,
            sort,
            model,
            category,
            tags,
        };
        // Clean up undefined/null values
        Object.keys(queryParams).forEach(key => 
            (queryParams[key] === undefined || queryParams[key] === null || queryParams[key] === '') && delete queryParams[key]
        );
        fetchRapps(page, queryParams);
    }
  }, [page]);
  
  if (items.length === 0 && !isLoading) {
    return (
      <div className="text-center text-white py-6 col-span-full">
        No items available, try another filter.
      </div>
    );
  }

  return (
    <>
      {items.map((rentProduct, i) => {
        const isLastItem = items.length === i + 1;
        return (
          <React.Fragment key={rentProduct.id}>
            <RentListing
              rentproduct={rentProduct}
              index={i}
              className={className}
              user={user}
            />
            {isLastItem && paginate && hasMore && <div ref={lastItemRef} />}
          </React.Fragment>
        );
      })}

      {isLoading && (
        <div className="col-span-full flex justify-center py-4">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )}

      {!hasMore && items.length > 0 && (
         <div className="col-span-full text-center py-4">
           <p>No more apps to load.</p>
         </div>
      )}
    </>
  );
};

export default React.memo(RentReel);