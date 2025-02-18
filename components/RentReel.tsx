"use client";

import React, { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import { debounce } from "lodash";
import { TQueryValidator } from "@/lib/validators/query-validator";
// import RentListing from "./ui/rentListing";
import { Rapp, User } from "@/server/payload-types";
const RentListing = dynamic(() => import("./ui/rentListing"), { ssr: false });

interface RentReelProps {
  href?: string;
  query: TQueryValidator;
  sort?: string;
  model?: string;
  category?: string;
  tags?: string;
  className?: string;
  user: User | null;
}

const FALLBACK_LIMIT = 4;

const RentReel: React.FC<RentReelProps> = ({
  query,
  sort,
  model,
  category,
  tags,
  className,
  user,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<{ items: Rapp[] } | null>(null);

  const fetchRapps = useCallback(
    debounce(async (queryParams) => {
      setIsLoading(true);
      try {
        const { data } = await axios.post(`/api2/rapps`, {
          limit: queryParams.limit ?? FALLBACK_LIMIT,
          query: queryParams,
        });
        setData(data);
      } catch (error) {
        console.error("Error fetching rental items:", error);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    const queryParams = { ...query, sort, model, category, tags };
    fetchRapps(queryParams);

    // Cleanup debounce on unmount
    return () => fetchRapps.cancel();
  }, [query, sort, model, category, tags, fetchRapps]);

  const classes = className;
  const rentProducts = data?.items || [];

  // console.log("query", query);
  const filterName = query.filters?.name || [];
  // console.log("filterName", filterName);
  const filteredRentProducts = rentProducts.filter((item) => {
    if (!filterName) return true; // No filter applied
    return item.name.toLowerCase().includes(String(filterName).toLowerCase());
  });

  // console.log("filteredRentProducts", filteredRentProducts);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[200px] ">
        <p>Loading...</p>
      </div>
    );
  }

  if (!rentProducts.length) {
    return (
      <div className="text-center text-white py-6">
        No items available, try another filter.
      </div>
    );
  }

  return (
    <>
      {rentProducts.map((rentProduct, i) => (
        <React.Suspense
          key={`product-placeholder-${i}`}
          fallback={
            <div className="bg-gray-200 animate-pulse rounded-md h-48 w-full lg:w-72 inline-block mr-2" />
          }
        >
          <RentListing
            key={`product-${i}`}
            rentproduct={rentProduct}
            index={i}
            className={className}
            user={user}
          />
        </React.Suspense>
      ))}
    </>
  );
};

export default React.memo(RentReel);
