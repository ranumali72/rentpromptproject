"use client";

import React, { useEffect, useState } from "react";
import { TQueryValidator } from "@/lib/validators/query-validator";
import Link from "next/link";
import RentListing from "./ui/rentListing";
import { Rapp } from "@/server/payload-types";
import axios from "axios";

interface RentReelProps {
  href?: string;
  query: TQueryValidator;
  filters?: { [key: string]: string[] };
  className?: string;
}

const FALLBACK_LIMIT = 4;

const RentReel: React.FC<RentReelProps> = ({
  href,
  query,
  filters,
  className,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>();
  // const { data: queryResults, isLoading } = trpc.getInfiniteRapps.useInfiniteQuery(
  //   {
  //     limit: query.limit ?? FALLBACK_LIMIT,
  //     query: { ...query, filters },
  //   },
  //   {
  //     getNextPageParam: (lastPage) => lastPage.nextPage,
  //   }
  // );
  useEffect(() => {
    setIsLoading(true);
    const fetchRapps = async () => {
      const { data } = await axios.post(
        `/api2/rapps`,
        //"http://localhost:3000/api2/products",
        { limit: query.limit ?? FALLBACK_LIMIT, query: { ...query, filters } }
      );
      setData(data);
      setIsLoading(false);
    };
    fetchRapps();
  }, []);
  const classes = className;
  const rentProducts = data?.items || [];

  let map: (Rapp | null)[] = [];
  if (rentProducts.length) {
    map = rentProducts;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  return (
    <>
      <div className="relative">
        <div className="mt-6 flex items-center w-full">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
            {map.map((rentproduct, i) => (
              <RentListing
                key={`product-${i}`}
                rentproduct={rentproduct}
                index={i}
                className={classes}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default RentReel;
