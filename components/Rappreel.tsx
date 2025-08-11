"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import RappListing from "./RappListing";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface RappReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  query: TQueryValidator;
  user: User;
  description?: string;
}

const FALLBACK_LIMIT = 4;

const RappReel = (props: RappReelProps) => {
  const { title, subtitle, href, query, user, description } = props;
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      if (direction === "left") {
        scrollRef.current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      } else if (direction === "right") {
        scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    }
  };

  const handleItemClick = (rapp) => {
    setSelectedItem(rapp);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams();
        const validQuery = query && typeof query === 'object' ? query : {};
        if (validQuery.sort) params.append('sort', validQuery.sort);
        params.append('limit', validQuery.limit?.toString() ?? FALLBACK_LIMIT.toString());
        if (validQuery.page) params.append('page', validQuery.page.toString());

        // Handle filters within query
        const filters = {
          category: validQuery.category,
          price: validQuery.price,
          product_type: validQuery.product_type,
          name: validQuery.name,
          model: validQuery.model,
          tags: validQuery.tags,
          generationType: validQuery.generationType,
        };


        // Validate and serialize filters
        if (!filters || typeof filters !== 'object') {
          console.error('Invalid filters object:', filters);
          throw new Error('Filters must be a valid object');
        }

        Object.entries(filters).forEach(([key, values]) => {
          if (values === undefined || values === null) {
            console.warn(`Skipping undefined/null filter: ${key}`);
            return;
          }
          const filterValues = Array.isArray(values)
            ? values
            : typeof values === 'string'
            ? [values]
            : [];
          if (filterValues.length === 0) {
            console.warn(`Skipping empty filter: ${key}`);
            return;
          }
          filterValues.forEach((value) => {
            if (value !== undefined && value !== null && value !== '') {
              params.append(`filters[${key}][]`, value.toString());
            }
          });
        });

        // Add other query parameters
        Object.entries(validQuery).forEach(([key, value]) => {
          if (
            !['sort', 'limit', 'page', 'category', 'price', 'product_type', 'name', 'model', 'tags', 'generationType'].includes(key) &&
            value !== undefined &&
            value !== null &&
            value !== ''
          ) {
            params.append(key, value.toString());
          }
        });

        const queryString = params.toString();
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-all-apps?${queryString}`;

        const result = await axios.get(url, {
          headers: {
            'Content-Type': 'application/json',
          },
        });

        setData(result?.data);
      } catch (error: any) {
        console.error('Error fetching rapps:', error.response?.data || error.message);
        setError(error.response?.data?.error || 'Failed to fetch rapps');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [query]);

  const rapps = data ? data?.items : [];
  let map: (Rapp | null)[] = [];

  if (rapps && rapps.length) {
    map = rapps;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  if (!isLoading && error) {
    return (
      <div className="text-center text-white py-6">
        Error: {error}
      </div>
    );
  }

  if (!isLoading && rapps.length === 0) {
    return (
      <div className="text-center text-white py-6">
        No apps available, try another filter.
      </div>
    );
  }

  return (
    <section className="md:py-14 py-10">
      <div className="flex mb-4 justify-between items-center gap-3">
        <div className="max-w-2xl lg:max-w-4xl lg:px-0 flex items-start flex-col">
          {title ? (
            <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl">{title}</h3>
          ) : null}
          {subtitle ? (
            <p className="text-sm text-gray-400 max-w-sm md:max-w-md">{subtitle}</p>
          ) : null}
        </div>

        {href ? (
          <Link
            href="/marketplace"
            className="bg-white/20 hover:bg-white/40 text-white font-semibold py-1 px-2 md:px-3 rounded-full flex items-center gap-1 min-w-fit text-sm md:text-md"
          >
            View All
            <span className="mb-[2px]">&rarr;</span>
          </Link>
        ) : null}
      </div>

      <div className="relative border-t border-muted-foreground">
        <div className="mt-2 flex items-center w-full">
          <div
            className="grid grid-flow-col mt-2 px-1 gap-x-3 md:gap-x-4 w-full overflow-x-auto py-2"
            id="xscroll"
            ref={scrollRef}
          >
            {map.map((rapp, i) => (
              <div
                key={`rapp-${i}`}
                className="rounded-lg shadow-lg w-[300px] cursor-pointer"
                onClick={() => handleItemClick(rapp)}
              >
                <RappListing rapp={rapp} index={i} user={user} />
              </div>
            ))}
          </div>

          <div className="absolute -bottom-12 right-2 flex gap-2 z-10">
            <button
              onClick={() => handleScroll("left")}
              className="p-2 rounded-full shadow-md bg-white text-indigo-600 hover:opacity-90"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={() => handleScroll("right")}
              className="p-2 rounded-full shadow-md bg-white text-indigo-600 hover:opacity-90"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RappReel;