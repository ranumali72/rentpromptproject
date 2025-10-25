"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Product, User } from "@/server/payload-types";
import GlobalCard from "@/app/card";
import { useEffect, useMemo, useRef, useState } from "react";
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

  const [data, setData] = useState<{ items: Product[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false);

  const observerRef = useRef<HTMLDivElement | null>(null);
  const normalizedFilters = useMemo(() => {
    const copy: { [key: string]: string[] } = {};
    Object.entries(filters).forEach(([key, values]) => {
      copy[key] = Array.isArray(values) ? values.filter(Boolean) : [];
    });
    return copy;
  }, [filters]);

  useEffect(() => {
    setPage(1);
    setData(null);
    setError(null);
    setHasNextPage(false);
    setHasInitiallyLoaded(false);

    setIsLoading(true);
  }, [JSON.stringify(query), JSON.stringify(normalizedFilters), sort]);

  useEffect(() => {
    const controller = new AbortController(); // 👈 used to cancel old fetch
    const signal = controller.signal;
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();

        // Pagination
        params.append("page", page.toString());
        params.append("limit", (query.limit ?? FALLBACK_LIMIT).toString());

        // Sorting
        const resolvedSort =
          typeof sort === "string" && sort.trim().length > 0
            ? sort.trim()
            : query.sort ?? undefined;
        if (resolvedSort) params.append("sort", resolvedSort);

        // ✅ Handle filters directly (multi-select supported)
        Object.entries(filters).forEach(([key, values]) => {
          if (Array.isArray(values)) {
            values.forEach((value) => {
              if (value && value !== "all") params.append(key, value);
            });
          }
        });

        // ✅ Add other query parameters (except duplicates)
        Object.entries(query).forEach(([key, value]) => {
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
          headers: { "Content-Type": "application/json" },
          signal,
        });
        if (signal.aborted) return;
        const newItems = result.data?.items ?? [];
        const nextPage = result.data?.nextPage ?? null;
        setHasNextPage(Boolean(nextPage));

        // ✅ Combine pages but prevent duplicates
        setData((prev) => {
          if (!prev || page === 1) return { items: newItems };
          const combined = [...prev.items, ...newItems];
          const uniqueItems = Array.from(
            new Map(combined.map((item) => [item.id, item])).values()
          );
          return { items: uniqueItems };
        });
      } catch (err: any) {
        if (axios.isCancel(err) || signal.aborted) return;
        console.error("Error fetching products:", err);
        setError(err?.message ?? "Failed to fetch products");
      } finally {
        setIsLoading(false);
        setHasInitiallyLoaded(true);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [page, JSON.stringify(query), JSON.stringify(filters), sort]);

  useEffect(() => {
    if (!observerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasNextPage && !isLoading) {
          setPage((prev) => prev + 1);
        }
      },
      { rootMargin: "300px" } // start loading a bit early
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [observerRef.current, hasNextPage, isLoading]);

  const products = data?.items || [];
  const placeholders = Array.from({
    length: query.limit ?? FALLBACK_LIMIT,
  }).map((_, i) => i);

  // Decide what to render: shimmer on first load, products otherwise
  const isFirstLoad = isLoading && page === 1;
  const productsToRender = isFirstLoad
    ? new Array(query.limit ?? FALLBACK_LIMIT).fill(null)
    : data?.items ?? [];

    
  const isCompactLayout =
    component === "rentplacePro" || component === "marketplace";

  let map: (Product | null)[] = [];
  if (products.length > 0) {
    map = products;
  } else if (isLoading && page === 1) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  if (!isLoading && hasInitiallyLoaded && productsToRender.length === 0) {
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
          {title && (
            <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-6 sm:gap-y-8 mt-6 w-full max-w-full min-w-0 sm:px-0 place-items-center sm:place-items-start">
          {productsToRender.map((product, i) =>
            !product ? (
              // Shimmer placeholder
              <div
                key={`placeholder-${i}`}
                className="h-[350px] w-full bg-secondary/20 animate-pulse rounded-lg"
              />
            ) : (
              // Actual product card
              <div key={product.id} className="w-full min-w-0 flex-shrink-0">
                <GlobalCard
                  id={product?.id}
                  isProd={true}
                  name={product?.name}
                  description={product?.description}
                  price={product?.price}
                  images={product?.images}
                  listingCategory={product?.listingCategory}
                  productCategory={product?.productCategory}
                  isFeatured={product?.isFeatured}
                  likes={product?.likes_length}
                  likes_user_id={product?.likes_user_id}
                  rating={product?.rating}
                  href={`/product/${product?.slug}`}
                  user={user}
                  buybtn={true}
                  profilecard={true}
                  productUserId={product?.user_id}
                  className="bg-card-responsive"
                />
              </div>
            )
          )}
        </div>
      </section>

      {isLoading && page > 1 && (
        <div className="flex justify-center items-center py-6">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {hasNextPage && !isLoading && <div ref={observerRef} className="h-10" />}

      {!hasNextPage && hasInitiallyLoaded && productsToRender.length && (
        <div className="flex justify-center items-center py-6 text-sm text-muted-foreground">
          No more products to load.
        </div>
      )}
    </>
  );
};

export default ProductReel;
