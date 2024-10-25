"use client";

import React, { useEffect, useState } from "react";
import { TQueryValidator } from "@/lib/validators/query-validator";
import RentListing from "./ui/rentListing";
import { Rapp } from "@/server/payload-types";
import axios from "axios";
import { User } from "../server/payload-types";
import { log } from "node:console";

interface RentReelProps {
  href?: string;
  query: TQueryValidator;
  filters?: { [key: string]: string[] };
  className?: string;
  user: User | null;
}

const FALLBACK_LIMIT = 4;

const RentReel: React.FC<RentReelProps> = ({
  href,
  query,
  filters,
  className,
  user,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    setIsLoading(true);
    const fetchRapps = async () => {
      try {
        const { data } = await axios.post(`/api2/rapps`, {
          limit: query.limit ?? FALLBACK_LIMIT,
          query: { ...query, filters },
        });
        setData(data);
      } catch (error) {
        console.error("Error fetching rental items:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRapps();
  }, [query, filters]);

  const classes = className;
  const rentProducts = data?.items || [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[200px] ">
        <p>Loading...</p>
      </div>
    );
  }

  if (!isLoading && rentProducts.length === 0) {
    return (
      <div className="text-center text-white py-6">
        No items available, try another filter.
      </div>
    );
  }

  console.log("++++++>>>>>>>>>>>>>>>>>_____");
  console.log("rentProducts", rentProducts);
  console.log("++++++>>>>>>>>>>>>>>>>>_____");

  return (
    <>
      {rentProducts.map((rentproduct: Rapp | null, i: number) => (
        <RentListing
          key={`product-${i}`}
          rentproduct={rentproduct}
          index={i}
          className={classes}
          user={user}
        />
      ))}
    </>
  );
};

export default RentReel;
