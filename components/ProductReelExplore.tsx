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
  handleClearFilters?: () => void; // Updated type for clarity
}

const FALLBACK_LIMIT = 4;

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query, filters = {}, user, component, handleClearFilters } = props;
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    const fetchProducts = async () => {
      try {
         const params = new URLSearchParams();

        // Add query parameters
        const validQuery = query && typeof query === 'object' ? query : {};
        params.append('offset', (validQuery.offset ?? 0).toString());

        if (validQuery.sort && Array.isArray(validQuery.sort)) {
          // Join array elements into a string (in case of multiple sorting options)
          const sortValue = validQuery.sort.join(',');
          params.append('sort', sortValue);
        } else if (validQuery.sort) {
          // If sort is already a single string, append it directly
          params.append('sort', validQuery.sort);
        }

       // Add filters as flat key-value pairs, with fallback for undefined/null
        const validFilters = filters && typeof filters === 'object' ? filters : {};
        Object.entries(validFilters).forEach(([key, values]) => {
          const filterValues = Array.isArray(values) ? values : [values];
          filterValues.forEach((value) => {
            if (value !== undefined && value !== null) {
              params.append(`filters[${key}][]`, value);
            }
          });
        });

        // Add other query options (e.g., price, status, featured, name)
        Object.entries(validQuery).forEach(([key, value]) => {
          if (!['sort',  'cursor', 'filters'].includes(key) && value !== undefined && value !== null) {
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

        setData(result?.data);
      } catch (error: any) {
        console.error('Error fetching products:', error);
        setError(error.message || 'Failed to fetch products');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  },  [JSON.stringify(query), JSON.stringify(filters)]);

  const products = data?.items || [];
 
  let map: (Product | null)[] = [];
  if (products && products.length) {
    map = products;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  if (!isLoading && products.length === 0) {
    return (
      <div className="text-center text-white py-6">
        No items available, try another filter.
      </div>
    );
  }

  return (
    <section className={`${component === "rentplacePro" || component === "marketplace" ? "md:py-0 py-0" : "md:py-14 py-10"}`}>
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
    </section>
  );
};

export default ProductReel;