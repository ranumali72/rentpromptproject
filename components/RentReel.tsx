"use client";

import React, { useEffect, useState } from "react";
import { TQueryValidator } from "@/lib/validators/query-validator";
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

  useEffect(() => {
    setIsLoading(true);
    const fetchRapps = async () => {
      const { data } = await axios.post(`/api2/rapps`, {
        limit: query.limit ?? FALLBACK_LIMIT,
        query: { ...query },
        filters: {
          ...filters,
          // status: ["approved"],
        },

      });
      setData(data);
      // console.log("data", data);
      setIsLoading(false);
    };
    fetchRapps();
  }, [query, filters]);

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
      {map.map((rentproduct, i) => (
        <RentListing
          key={`product-${i}`}
          rentproduct={rentproduct}
          index={i}
          className={classes}
        />
      ))}
    </>
  );
};

export default RentReel;
