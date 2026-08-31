"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Product, User } from "@/server/payload-types";
import GlobalCard from "@/app/card";
import { useMyLikes, getCachedLikeCount } from "@/hooks/useMyLikes";
import HorizontalScrollContainer from "./ui/HorizontalScrollContainer"; // Import the new component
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
}

const FALLBACK_LIMIT = 8; // Show 8 products for landing page

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query, filters, user, mobileSingleCard } =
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
    // Force limit to 8 for landing page
    map = products.slice(0, 8);
  } else if (isLoading) {
    map = new Array<null>(8).fill(null);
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
      <div className="max-w-7xl mx-auto max-md:px-12 sm:px-6 mb-6 sm:mb-8">
        <PageHeader
          title={title}
          subtitle={subtitle}
          titleLevel={2}
          titleVariant="default"
          className="space-y-1 max-md:pl-3"
          action={
            href && (
              <Link href={href}>
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-transparent px-2.5 py-1 text-[13px] font-medium text-white/75 shadow-none transition-colors hover:text-white sm:hidden">
                    View all <ChevronRight className="h-4 w-4" />
                  </span>
                  <Badge
                    className="hidden items-center gap-1 px-4 py-1.5 text-sm font-medium shadow-sm sm:flex"
                    variant="default"
                  >
                    View all <ChevronRight className="h-4 w-4" />
                  </Badge>
                </>
              </Link>
            )
          }
        />
      </div>

      {/* Redesigned Horizontal Scroller */}
      <div className="mt-4">
        <div className="relative bg-background">
          <HorizontalScrollContainer
            cardWidth={320}
            gap={16}
            showGradients={true}
            autoScroll={true}
            autoScrollSpeed={0.8}
            pauseOnHover={true}
            infiniteScroll={true}
            className="relative"
          >
            {map.map((product, i) => {
              if (!product) {
                return (
                  <div
                    key={`product-placeholder-${i}`}
                    className="flex-none w-[calc((100vw-2rem)/2)] min-w-[calc((100vw-2rem)/2)] sm:w-[300px] sm:min-w-[300px] h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50 horizontal-scroll-item justify-center"
                  />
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
                  // className="flex-none w-[calc(0.7*(100vw))] min-w-[calc(0.7*(100vw-2rem))] sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item overflow-hidden"
                  className={`flex-none ${
                    mobileSingleCard
                      ? "w-[80vw] min-w-[80vw] max-w-[300px]" // mobile-friendly card, same size as desktop
                      : "w-[calc(0.7*(100vw))] min-w-[calc(0.7*(100vw-2rem))]" // default multiple cards
                  } sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item`}
                >
                  <GlobalCard
                    id={product.id}
                    isProd={true}
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    discountedPrice={product.discountedPrice}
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
                  />
                </div>
              );
            })}
          </HorizontalScrollContainer>
        </div>
      </div>
    </section>
  );
};

export default ProductReel;
