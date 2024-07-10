"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Product } from "@/server/payload-types";
import Link from "next/link";
import ProductListing from "./ProductListing";
import { useEffect, useState } from "react";
import axios from "axios";

interface ProductReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  query: TQueryValidator;
}

const FALLBACK_LIMIT = 4;

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query } = props;
  const [user, setUser] = useState();
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    fetch("http://localhost:3000/api/users/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data) {
          throw new Error("Invalid User Data");
        } else {
          // console.log(data)
          setUser(data?.user);
        }
      });
    setIsLoading(true);
    const fetchProducts = async () => {
      const result = await axios.post(
        // `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api2/products`,
        "http://localhost:3000/api2/products",
        { query, limit: query.limit }
      );
      setData(result.data);
      setIsLoading(false);
    };
    fetchProducts();
  }, []);
  const products = data ? data?.items : [];

  let map: (Product | null)[] = [];

  if (products && products.length) {
    map = products;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  return (
    <section className="py-8">
      <div className="md:flex md:items-center md:justify-between mb-4">
        <div className="max-w-2xl lg:max-w-4xl lg:px-0">
          {title ? (
            <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          ) : null}
          {subtitle ? (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        {href ? (
          <Link
            href={href}
            className="hidden text-sm font-medium text-primary-muted  md:block bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded-full z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
          >
            View All {}
            <span aria-hidden="true">&rarr;</span>
          </Link>
        ) : null}
      </div>

      <div className="relative">
        <div className="mt-6 flex items-center w-full">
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
