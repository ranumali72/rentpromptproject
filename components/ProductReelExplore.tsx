"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Product, User } from "@/server/payload-types";
// import ProductListing from "./ProductListing"; // Commented out old component
import GlobalCard from "@/app/card"; // New global card component
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Loader2 } from "lucide-react";

interface ProductReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  filters?: { [key: string]: string[] | undefined };
  query: TQueryValidator;
  sort?: string;
  user: User;
  component?: string;
  handleClearFilters?: () => void;
}

const FALLBACK_LIMIT = 10;

const ProductReel = (props: ProductReelProps) => {
  const {
    title,
    subtitle,
    href,
    query,
    filters = {},
    sort,
    user,
    component,
    handleClearFilters,
  } = props;
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false); // Track if first load attempted

  const observerRef = useRef<HTMLDivElement | null>(null);

  const handleScroll = () => {
    const scrollContainer = document.documentElement;
    // Check if the user is near the bottom (more flexible threshold)
    const threshold = 1.5; // Load new items when there's 1.5 times the viewport height left to scroll
    if (
      scrollContainer.scrollTop + scrollContainer.clientHeight >=
        scrollContainer.scrollHeight -
          scrollContainer.clientHeight / threshold &&
      !isLoading &&
      hasNextPage
    ) {
      setPage((prevPage) => prevPage + 1);
    }
  };

  useEffect(() => {
    setPage(1);
    setData(null);
    setError(null);
    setHasNextPage(false);
    setHasInitiallyLoaded(false); // Reset on filter/query change
  }, [JSON.stringify(query), JSON.stringify(filters), sort]);

  useEffect(() => {
    if (page === 1 && data && hasInitiallyLoaded) return;
    setIsLoading(true);
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams();
        const validQuery = query && typeof query === "object" ? query : {};

        params.append("page", page.toString());
        params.append("limit", (validQuery.limit ?? FALLBACK_LIMIT).toString());

        const resolvedSort =
          typeof sort === "string" && sort.trim().length > 0
            ? sort.trim()
            : typeof validQuery.sort === "string" &&
              validQuery.sort.trim().length > 0
            ? validQuery.sort.trim()
            : undefined;

        if (resolvedSort) {
          params.append("sort", resolvedSort);
        }

        const validFilters =
          filters && typeof filters === "object" ? filters : {};
        Object.entries(validFilters).forEach(([key, values]) => {
          if (!values) return;
          const filterValues = Array.isArray(values) ? values : [values];
          filterValues.forEach((value) => {
            if (value !== undefined && value !== null) {
              params.append(key, value);
            }
          });
        });

        Object.entries(validQuery).forEach(([key, value]) => {
          if (
            !["sort", "limit", "page", "filters"].includes(key) &&
            value !== undefined &&
            value !== null
          ) {
            params.append(key, value.toString());
          }
        });

        const queryString = params.toString();
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-all-products?${queryString}`;

        const result = await axios.get(url, {
          headers: {
            "Content-Type": "application/json",
          },
        });
        const newItems = result.data?.items ?? [];
        const nextPage = result.data?.nextPage ?? null;
        setHasNextPage(Boolean(nextPage));

        setData((prevData: any) => {
          if (!prevData || page === 1) {
            return { items: newItems };
          }
          const combinedItems = [...prevData.items, ...newItems];
          const uniqueItems = Array.from(
            new Set(combinedItems.map((item: any) => item.id))
          ).map((id) => combinedItems.find((item: any) => item.id === id));
          return { items: uniqueItems };
        });
      } catch (error: any) {
        console.error("Error fetching products:", error);
        const message =
          typeof error?.message === "string"
            ? error.message
            : "Failed to fetch products";
        setError(message);
      } finally {
        setIsLoading(false);
        setHasInitiallyLoaded(true);
      }
    };

    fetchProducts();
  }, [page, JSON.stringify(query), JSON.stringify(filters), sort]);

  // useEffect(() => {
  //   window.addEventListener("scroll", handleScroll);
  //   return () => window.removeEventListener("scroll", handleScroll);
  // }, [isLoading, hasNextPage]);
  useEffect(() => {
    if (!observerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasNextPage && !isLoading) {
          setPage((prevPage) => prevPage + 1);
        }
      },
      { rootMargin: "200px" } // Load early when 200px near bottom
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [observerRef.current, hasNextPage, isLoading]);

  const products = data?.items || [];
  const isCompactLayout =
    component === "rentplacePro" || component === "marketplace";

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
    <>
      <section
        className={`${
          isCompactLayout ? "md:py-0 py-0" : "md:py-14 py-10"
        } w-full max-w-full`}
      >
        <div className="mb-6">
          {title ? (
            <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl">
              {title}
            </h3>
          ) : null}
          {subtitle ? (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        {/* Simple Grid Layout - PromptBase style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-6 sm:gap-y-8 mt-6 w-full max-w-full overflow-hidden sm:overflow-visible min-w-0 sm:px-0 place-items-center sm:place-items-start">
          {map.map((product, i) => {
            if (!product) {
              return (
                <div
                  key={`product-placeholder-${i}`}
                  className="h-[350px] w-full bg-secondary/20 animate-pulse rounded-lg mx-auto"
                />
              );
            }
            return (
              <div
                key={`product-${i}`}
                className="w-full min-w-0 overflow-hidden sm:overflow-visible flex-shrink-0 max-w-full sm:max-w-none"
              >
                <GlobalCard
                  id={product.id}
                  isProd={true}
                  name={product.name}
                  description={product.description}
                  price={product.price}
                  images={product?.images}
                  // category={product.category}
                  listingCategory={product.listingCategory}
                  productCategory={product.productCategory}
                  isFeatured={product.isFeatured}
                  likes={product?.likes_length}
                  likes_user_id={product?.likes_user_id}
                  rating={product.rating}
                  href={`/product/${product.slug}`}
                  user={user}
                />
              </div>
            );
          })}
        </div>
      </section>

      {isLoading && page > 1 && (
        <div className="flex justify-center items-center py-6">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Infinite scroll trigger */}
      {hasNextPage && !isLoading && <div ref={observerRef} className="h-10" />}
      {!hasNextPage && hasInitiallyLoaded && (
        <div className="flex justify-center items-center py-6 text-sm text-muted-foreground">
          No more products to load.
        </div>
      )}
    </>
  );
};

export default ProductReel;
