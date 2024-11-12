"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import RappListing from "./RappListing";
import { Info } from "lucide-react";

interface RappReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  filters?: { [key: string]: string[] };
  query: TQueryValidator;
  user: User;
}

const FALLBACK_LIMIT = 4;

const RappReel = (props: RappReelProps) => {
  const { title, subtitle, href, query, user } = props;
  // const [user, setUser] = useState();
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);

        const result = await axios.post(`/api2/rapps`, {
          query,
          limit: query.limit,
        });

        setData(result.data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const rapps = data ? data?.items : [];
// console.log("rapps+++",rapps);

  let map: (Rapp | null)[] = [];

  if (rapps && rapps.length) {
    map = rapps;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  return (
    <section className="md:py-8">
      <div className="flex mb-4 justify-between items-center">
        <div className="max-w-2xl lg:max-w-4xl lg:px-0 flex flex-row items-center gap-2">
          {title ? (
            <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl">
              {title}
            </h3>
          ) : null}
          {subtitle ? (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
          <div className="relative group">
            <Info />
            <div className="absolute left-1/2 md:-translate-x-0 transform -translate-x-1/2 md:left-full md:top-1/2 md:-translate-y-1/2 ml-2 hidden group-hover:flex flex-col items-start z-50">
              <div className="bg-black/[0.4] shadow-2xl p-2 backdrop-blur-md text-white text-xs mt-2 rounded py-2 px-4 w-40 md:w-72">
                <p>
                  A Rapp is a RentPrompts AI app that can be created in few
                  minutes with live preview feature.
                </p>
                <a href="/sell/collections/rapps" className="underline block" target="_blank">
                  Visit Seller platform to know more.
                </a>
              </div>
            </div>
          </div>
        </div>

        {href ? (
          <Link
            href="/explore"
            className="bg-white/20 hover:bg-white/40 text-white font-semibold py-1 px-2 md:px-3 rounded-full flex items-center gap-1 min-w-fit text-sm md:text-md"
          >
            View All
            <span className="mb-[2px]">&rarr;</span>
          </Link>
        ) : null}
      </div>

      <div className="relative">
        <div className="mt-6 flex items-center w-full">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
            {map.map((rapp, i) => (
              <RappListing
                key={`rapp-${i}`}
                rapp={rapp}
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

export default RappReel;
