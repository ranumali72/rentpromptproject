"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";

import { Product } from "@/server/payload-types";
import Link from "next/link";
import ProductListing from "./ProductListing";
import { BackgroundGradient } from "./ui/background-gradient";
import { Rapp } from "@/server/payload-types";
import { useEffect, useState } from "react";
import axios from "axios";
import RentListing from "./ui/rentListing";

interface rentReelNewProps {
  href?: string;
  query: TQueryValidator;
  userId: string;
}

const FALLBACK_LIMIT = 4;

const RentReelNew = (props: rentReelNewProps) => {
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const { href, query, userId } = props;

  useEffect(() => {
    setIsLoading(true);
    const fetchRapps = async () => {
      const { data } = await axios.post(
        // `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api2/rapps`
        "http://localhost:3000/api2/products",
        { limit: query.limit ?? FALLBACK_LIMIT, query: { ...query } }
      );
      setData(data);
      setIsLoading(false);
    };
    fetchRapps();
  }, []);

  const rentProducts = data?.items || [];

  // let map: (Rapp | null)[] = [];
  // if (rentProducts && rentProducts.length) {
  //   map = rentProducts;
  // } else if (isLoading) {
  //   map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  // }

  // const newMap = map.filter((rentProducts) => {
  //   return rentProducts?.users?.id === userId;
  // });

  return (
    <section className="py-8">
      {/* <div className='md:flex md:items-center md:justify-between mb-4'>
        {href ? (
          <Link
            href={href}
            className='hidden text-sm font-medium text-primary-muted  md:block bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded-full z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none'>
            View All{' '}
            <span aria-hidden='true'>&rarr;</span>
          </Link>
        ) : null}
      </div> */}

      {/* <div className='relative'> */}
      {/* <div className='mt-6 flex items-center w-full'> */}
      {/* <div className='w-full grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4 md:gap-y-10 lg:gap-x-8'> */}
      {rentProducts.map((rentproduct, i) => (
        <RentListing
          key={`product-${i}`}
          rentproduct={rentproduct}
          index={i}
          className="inline-block w-72 mx-2"
        />
      ))}
      {/* </div> */}
      {/* <div>{map?.map((rent) => {
            return(
              <div>{JSON.stringify(rent?.users?.id)}</div>
            );
          })}</div> */}
      {/* </div> */}
      {/* </div> */}
    </section>
  );
};

export default RentReelNew;
