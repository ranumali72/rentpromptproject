"use client";

import { QueryValidator, TQueryValidator } from "@/lib/validators/query-validator";
import { Product, User } from "@/server/payload-types";
import Link from "next/link";
import ProductListing from "./ProductListing";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  filters?: { [key: string]: string[] };
  query: TQueryValidator;
  user: User;
  component?: string;
  handleClearFilters?: () => void;
}

const FALLBACK_LIMIT = 4;

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query, filters = {}, user, component, handleClearFilters } = props;
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(true); // Start with true to prevent flash
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false); // Track if first load attempted
  
  const reelRef = useRef<HTMLElement>(null);

  const handleScroll = () => {
    const scrollContainer = document.documentElement;
    // Check if the user is near the bottom (more flexible threshold)
    const threshold = 1.5; // Load new items when there's 1.5 times the viewport height left to scroll
    if (
      scrollContainer.scrollTop + scrollContainer.clientHeight >= scrollContainer.scrollHeight - scrollContainer.clientHeight / threshold &&
      !isLoading &&
      hasNextPage
    ) {
      setPage(prevPage => prevPage + 1);
    }
  };

  useEffect(() => {
    setPage(1);
    setData(null);
    setHasNextPage(false);
    setHasInitiallyLoaded(false); // Reset on filter/query change
  }, [JSON.stringify(query), JSON.stringify(filters)]);

  useEffect(() => {
    if (page === 1 && data) return;
    setIsLoading(true);
    setError(null);

    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams();
        const validQuery = query && typeof query === 'object' ? query : {};

        params.append('page', page.toString());
        params.append('limit', (validQuery.limit ?? FALLBACK_LIMIT).toString());

        if (validQuery.sort) {
          params.append('sort', validQuery.sort);
        }

        const validFilters = filters && typeof filters === 'object' ? filters : {};
        Object.entries(validFilters).forEach(([key, values]) => {
          const filterValues = Array.isArray(values) ? values : [values];
          filterValues.forEach((value) => {
            if (value !== undefined && value !== null) {
              params.append(`${key}`, value);
            }
          });
        });

        Object.entries(validQuery).forEach(([key, value]) => {
          if (!['sort', 'limit', 'page', 'filters'].includes(key) && value !== undefined && value !== null) {
            params.append(key, value.toString());
          }
        });

        const queryString = params.toString();
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-all-products?${queryString}`;
        const result = await axios.get(url, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        const newItems = result.data.items;
        setHasNextPage(!!result.data.nextPage);

        setData((prevData: any) => {
          if (!prevData) {
            return { items: newItems };
          }
          const combinedItems = [...prevData.items, ...newItems];
          const uniqueItems = Array.from(new Set(combinedItems.map((item: any) => item.id)))
            .map(id => combinedItems.find((item: any) => item.id === id));
          return { items: uniqueItems };
        });

      } catch (error: any) {
        console.error('Error fetching products:', error);
        setError(error.message || 'Failed to fetch products');
      } finally {
        setIsLoading(false);
        setHasInitiallyLoaded(true); // Mark that we've attempted initial load
      }
    };

    fetchProducts();
  }, [page, JSON.stringify(query), JSON.stringify(filters)]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoading, hasNextPage]);

  const products = data?.items || [];
  
  let map: (Product | null)[] = [];
  if (products && products.length) {
    map = products;
  } else if (isLoading && page === 1) { 
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  // Only show "no items" message after initial load is complete
  if (!isLoading && hasInitiallyLoaded && products.length === 0) {
    return (
      <div className="text-center text-white py-6">
        No items available, try another filter.
      </div>
    );
  }

  return (
    <section className={`${component === "rentplacePro" || component === "marketplace" ? "md:py-0 py-0" : "md:py-14 py-10"}`} ref={reelRef}>
      <div className="flex mb-4 justify-between items-center">
        <div className="max-w-2xl lg:max-w-4xl lg:px-0">
          {title ? (
            <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl">{title}</h3>
          ) : null}
          {subtitle ? (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        {href ? (
          <Link
            href="/marketplace?displayProducts=true"
            className="bg-white/20 hover:bg-white/40 text-white font-semibold py-1 px-2 md:px-3 rounded-full flex items-center gap-1 min-w-fit text-sm md:text-md"
          >
            View All
            <span className="mb-[2px]">&rarr;</span>
          </Link>
        ) : null}
      </div>

      <div className="relative">
        <div className="flex items-center w-full">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
            {map.map((product, i) => (
              <ProductListing
                key={`product-${i}`}
                product={product}
                index={i}
                user={user}
              />
            ))}
          </div>
        </div>
      </div>
      
      {/* {isLoading && products.length > 0 && (
        <div className="text-center text-white py-6">
          Loading more products...
        </div>
      )} */}
    </section>
  );
};

export default ProductReel;