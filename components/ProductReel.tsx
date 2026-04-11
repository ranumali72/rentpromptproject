"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Product, User } from "@/server/payload-types";
import GlobalCard from "@/app/card";
import HorizontalScrollContainer from "./ui/HorizontalScrollContainer"; // Import the new component
import { useEffect, useRef, useState } from "react";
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
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(true); // Start with true to prevent flash
  const [error, setError] = useState(null);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false); // Track if first load attempted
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
  }, [query, filters]);

  const products = data ? data?.items : [];

  let map: (Product | null)[] = [];

  if (products && products.length) {
    // Force limit to 8 for landing page
    map = products.slice(0, 8);
  } else if (isLoading) {
    map = new Array<null>(8).fill(null);
  }
  // Only show "no items" message after initial load is complete
  if (!isLoading && hasInitiallyLoaded && products.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-6">
        No items available, try another filter.
      </div>
    );
  }

  return (
    <section className="py-8 sm:py-16 md:py-20">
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
                      ? "w-[calc(100vw-2rem)] min-w-[calc(100vw-2rem)]" // 👈 1 full card per view
                      : "w-[calc(0.7*(100vw))] min-w-[calc(0.7*(100vw-2rem))]" // default multiple cards
                  } sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item`}
                >
                  <GlobalCard
                    id={product.id}
                    isProd={true}
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    images={product.images}
                    listingCategory={product.listingCategory}
                    productCategory={product.productCategory}
                    isFeatured={product.isFeatured}
                    likes={product?.likes_length}
                    likes_user_id={product?.likes_user_id}
                    rating={product.rating}
                    href={`/product/${product.slug}`}
                    user={user}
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
