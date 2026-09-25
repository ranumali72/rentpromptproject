"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Product, User } from "@/server/payload-types";
import GlobalCard from "@/app/card";
import { useMyLikes, getCachedLikeCount } from "@/hooks/useMyLikes";
import { useUser } from "@/app/context/UserContext";
import { useGuestCountry } from "@/app/hooks/use-guest-country";
import { guestCurrencyForCountry } from "@/lib/utils/guestCurrency";
import { useEffect, useRef, useState } from "react";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import axios from "axios";

import { PageHeader, SectionDivider } from "./ui/typography";
import { Badge } from "./ui/badge";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

interface ProductReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  filters?: { [key: string]: string[] };
  query: TQueryValidator;
  user: User;
  mobileSingleCard?: boolean;
  compactGap?: boolean;
}

const FALLBACK_LIMIT = 8; // Show 8 products for landing page

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query, filters, user, mobileSingleCard, compactGap } =
    props;

  // Guest price localization (display-only): same mechanism as the Product
  // Slug Page (lib/utils/guestCurrency.ts) — India → INR, elsewhere → USD,
  // logged-in users keep the Joule price.
  const { user: contextUser } = useUser();
  const isGuest = !(contextUser || user);
  const visitorCountry = useGuestCountry(isGuest);
  const guestCurrency = guestCurrencyForCountry(visitorCountry);

  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(true); // Start with true to prevent flash
  const [error, setError] = useState(null);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false); // Track if first load attempted

  // This reel sits well below the fold (~1.7 screens down on the product page), but it
  // used to fetch on mount, competing with above-the-fold work for bandwidth and backend
  // capacity on every page view — including the majority that never scroll to it.
  // Deferred until the user approaches it; the skeleton below still reserves the row's
  // height from first paint, so nothing shifts when the data lands.
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldLoad = useInViewOnce(sectionRef);
  const scrollRef = useRef(null);

  // const handleItemClick = (data) => {
  //   setSelectedItem(data); // Set the selected item
  // };
  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 300; // Adjust scroll amount as needed
      if (direction === "left") {
        scrollRef.current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      } else if (direction === "right") {
        scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    }
  };

  useEffect(() => {
    if (!shouldLoad) return;
    setIsLoading(true);
    const fetchProducts = async () => {
      try {
        // Manual query string serialization
        const params = new URLSearchParams();

        // Add query parameters
        if (query.sort) params.append("sort", query.sort);
        params.append("limit", (query.limit ?? FALLBACK_LIMIT).toString());
        params.append("page", "1"); // Use page instead of cursor

        // Add filters as flat key-value pairs, with fallback for undefined/null
        const validFilters =
          filters && typeof filters === "object" ? filters : {};
        Object.entries(validFilters).forEach(([key, values]) => {
          const filterValues = Array.isArray(values) ? values : [values];
          filterValues.forEach((value) => {
            if (value !== undefined && value !== null) {
              params.append(`filters[${key}][]`, value);
            }
          });
        });

        // Add other query options (e.g., price, status, featured, name)
        const validQuery = query && typeof query === "object" ? query : {};
        Object.entries(validQuery).forEach(([key, value]) => {
          if (
            !["sort", "limit", "page", "filters"].includes(key) &&
            value !== undefined &&
            value !== null
          ) {
            params.append(key, value.toString());
          }
        });

        const response = await axios.get(
          `${
            process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
          }/api/products/get-all-products?${params.toString()}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        setData(response.data);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.message || "Failed to fetch products");
      } finally {
        setIsLoading(false);
        setHasInitiallyLoaded(true); // Mark that we've attempted initial load
      }
    };
    fetchProducts();
  }, [query, filters, shouldLoad]);

  const products = data ? data?.items : [];

  // Per-user liked state (products), fetched from the uncached my-likes endpoint.
  const likedSet = useMyLikes(
    "products",
    Array.isArray(products) ? products.map((p: any) => p?.id) : []
  );

  let map: (Product | null)[] = [];

  if (products && products.length) {
    // Force limit to 12 for landing page
    map = products.slice(0, 12);
  } else if (isLoading) {
    map = new Array<null>(12).fill(null);
  }
  if (!isLoading && hasInitiallyLoaded && products.length === 0) {
    return (
      <div className="flex w-full col-span-full flex-col items-center justify-center pt-16 pb-8 px-4 text-center">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-2 opacity-60">

          <path d="M30 36h60l-24 28v20l-12-6V64L30 36Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none" className="text-muted-foreground"/>
          <path d="M30 36h60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
          <circle cx="82" cy="38" r="14" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="1.5" className="text-border"/>
          <path d="M76 32l12 12M88 32L76 44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
          <circle cx="48" cy="78" r="3" fill="currentColor" className="text-border"/>
          <circle cx="60" cy="84" r="3" fill="currentColor" className="text-border"/>
          <circle cx="72" cy="78" r="3" fill="currentColor" className="text-border"/>
        </svg>
        <p className="text-base font-semibold text-foreground/70 mb-1">No results found</p>
        <p className="text-sm text-muted-foreground">No items match your filters. Try adjusting or resetting them.</p>
      </div>
    );
  }

  return (
    <section ref={sectionRef} className="py-8 sm:py-16 md:py-20">
      <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6 mb-6 sm:mb-8">
        <PageHeader
          title={title}
          subtitle={subtitle}
          titleLevel={2}
          titleVariant="default"
          className="space-y-1 max-md:pl-3"
          action={
            href ? (
              <Link href={href} className="sm:hidden">
                <Badge
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium shadow-sm"
                  variant="default"
                >
                  View All <ChevronRight className="h-3.5 w-3.5" />
                </Badge>
              </Link>
            ) : undefined
          }
        />
      </div>

      {/* Card grid with faded bottom row + overlapping "View all" button */}
      <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6">
        <div className="relative">
          <div
            className={`${compactGap ? "gap-2.5 sm:gap-3.5" : "gap-4 sm:gap-6"} ${
              mobileSingleCard
                ? "flex overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4"
                : "grid grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {map.slice(0, 12).map((product, i) => {
              const itemWrapperClass = mobileSingleCard
                ? "shrink-0 w-[78%] max-w-[320px] snap-start sm:w-auto sm:max-w-none sm:shrink"
                : "";
              const hiddenClass =
                !mobileSingleCard && i >= 8 ? "hidden sm:block" : "";
              if (!product) {
                return (
                  <div
                    key={`product-placeholder-${i}`}
                    className={`${itemWrapperClass} ${hiddenClass}`}
                  >
                    <div className="h-[350px] w-full bg-card/30 animate-pulse rounded-xl border border-border/50" />
                  </div>
                );
              }

              // Process creator data for products (if available)
              const creatorData =
                (product as any).creator &&
                typeof (product as any).creator === "object"
                  ? {
                      user_name: (product as any).creator.user_name,
                      id: (product as any).creator.id,
                    }
                  : undefined;

              // Process tags data for products (if available)
              const tagsData =
                ((product as any).tags
                  ?.map((tag: any) =>
                    typeof tag === "string" ? tag : tag?.name || tag?.value
                  )
                  .filter(Boolean) as string[]) || [];

              return (
                <div
                  key={`product-${i}`}
                  className={`${itemWrapperClass} ${hiddenClass}`}
                >
                  <GlobalCard
                    id={product.id}
                    isProd={true}
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    discountedPrice={(product as any).discountedPrice}
                    images={product.images}
                    listingCategory={product.listingCategory}
                    productCategory={product.productCategory}
                    isFeatured={product.isFeatured}
                    likes={getCachedLikeCount("products", product.id) ?? product?.likes_length}
                    isLiked={likedSet.has(String(product.id))}
                    rating={product.rating}
                    href={`/product/${product.slug}`}
                    user={user}
                    isGuest={isGuest}
                    guestCurrency={guestCurrency}
                    creator={creatorData}
                    createdAt={product.createdAt}
                    productUserId={product?.user_id}
                    buybtn={true}
                    tags={tagsData}
                    className="h-full"
                    profilecard={false}
                    isAiApp={true}
                    useCompactBadgeLayout
                    useLegacyMetaBadge
                    productCard={true}
                    disableHoverLift
                  />
                </div>
              );
            })}
          </div>

          {href && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 sm:h-52 bg-gradient-to-t from-background via-background/85 to-transparent hidden sm:block" />
              <div className="absolute inset-x-0 bottom-4 sm:bottom-6 hidden sm:flex justify-center">
                <Link href={href}>
                  <Badge
                    className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium shadow-sm"
                    variant="default"
                  >
                    View All Products <ChevronRight className="h-4 w-4" />
                  </Badge>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductReel;
