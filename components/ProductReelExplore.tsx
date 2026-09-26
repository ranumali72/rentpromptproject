"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Product, User } from "@/server/payload-types";
import GlobalCard, { MARKETPLACE_CARD_IMAGE_SIZES } from "@/app/card";
import { useMyLikes, getCachedLikeCount } from "@/hooks/useMyLikes";
import { useUser } from "@/app/context/UserContext";
import { useGuestCountry } from "@/app/hooks/use-guest-country";
import { guestCurrencyForCountry } from "@/lib/utils/guestCurrency";
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2 } from "lucide-react";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  buildProductReelUrl,
  fetchReelList,
  getFreshReelList,
  normalizeReelFilters,
  PRODUCT_REEL_FALLBACK_LIMIT,
} from "@/components/reelListCache";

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
  horizontal?: boolean;
  paginate?: boolean;
  hideWhenEmpty?: boolean;
  viewAllHref?: string;
  compactPriceBadge?: boolean;
}

const FALLBACK_LIMIT = PRODUCT_REEL_FALLBACK_LIMIT;
const HORIZONTAL_PRODUCT_CARD_CLASSNAME =
  "horizontal-scroll-item flex-none w-[80vw] min-w-[80vw] max-w-[300px] sm:w-[calc((var(--marketplace-track-width)-0.75rem)/2)] sm:min-w-[calc((var(--marketplace-track-width)-0.75rem)/2)] sm:max-w-[calc((var(--marketplace-track-width)-0.75rem)/2)] md:w-[calc((var(--marketplace-track-width)-1.5rem)/3)] md:min-w-[calc((var(--marketplace-track-width)-1.5rem)/3)] md:max-w-[calc((var(--marketplace-track-width)-1.5rem)/3)] xl:w-[calc((var(--marketplace-track-width)-2.25rem)/4)] xl:min-w-[calc((var(--marketplace-track-width)-2.25rem)/4)] xl:max-w-[calc((var(--marketplace-track-width)-2.25rem)/4)]";
const VIEW_ALL_BUTTON_CLASSNAME =
  "h-8 gap-1.5 border-white/15 bg-transparent px-3 text-xs !text-white hover:border-white/30 hover:bg-white/5 hover:!text-white [&_svg]:text-white";

const ProductReel = (props: ProductReelProps) => {
  const {
    title,
    subtitle,
    query,
    filters = {},
    sort,
    user,
    component,
    horizontal = false,
    paginate = true,
    hideWhenEmpty = false,
    viewAllHref,
    compactPriceBadge = false,
  } = props;

  // Guest price localization (display-only): same mechanism as the Product
  // Slug Page (lib/utils/guestCurrency.ts) — India → INR, elsewhere → USD,
  // logged-in users keep the Joule price.
  const { user: contextUser } = useUser();
  const isGuest = !(contextUser || user);
  const visitorCountry = useGuestCountry(isGuest);
  const guestCurrency = guestCurrencyForCountry(visitorCountry);

  const queryClient = useQueryClient();
  // A reel remounted by a tab/filter switch starts from its cached first page (if
  // still fresh) instead of an empty skeleton; the fetch effect below then resolves
  // from the same cache without a network request.
  const [initialPage] = useState(() => {
    const cached = getFreshReelList(
      queryClient,
      buildProductReelUrl(query, normalizeReelFilters(filters), sort ?? "", 1)
    );
    return cached ? cached : null;
  });

  const [data, setData] = useState<{ items: Product[] } | null>(() =>
    initialPage ? { items: initialPage.items ?? [] } : null
  );
  // Starts in the loading state when there is nothing cached, so the very first
  // frame shows the skeleton instead of an empty section.
  const [isLoading, setIsLoading] = useState(!initialPage);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(() =>
    initialPage ? Boolean(initialPage.nextPage ?? null) : false
  );
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(!!initialPage);

  const observerRef = useRef<HTMLDivElement | null>(null);
  const prevRequestKeyRef = useRef("");

  const requestKey = useMemo(
    () =>
      JSON.stringify({
        query,
        filters: normalizeReelFilters(filters),
        sort: sort ?? "",
      }),
    [filters, query, sort]
  );
  const requestConfig = useMemo(
    () =>
      JSON.parse(requestKey) as {
        query: TQueryValidator;
        filters: { [key: string]: string[] };
        sort: string;
      },
    [requestKey]
  );

  // Fetch products
  useEffect(() => {
    const isRequestChange =
      prevRequestKeyRef.current !== requestKey && prevRequestKeyRef.current !== "";

    if (isRequestChange) {
      setData(null);
      setHasNextPage(false);
      setHasInitiallyLoaded(false);

      if (page !== 1) {
        prevRequestKeyRef.current = requestKey;
        setPage(1);
        return;
      }
    }

    prevRequestKeyRef.current = requestKey;

    const controller = new AbortController();
    const signal = controller.signal;
    const currentQuery = requestConfig.query;
    const currentFilters = requestConfig.filters;
    const currentSort = requestConfig.sort;

    const fetchProducts = async () => {
      const url = buildProductReelUrl(currentQuery, currentFilters, currentSort, page);
      // A fresh cached page is applied without passing through the loading state,
      // so remounting a reel never flashes its skeleton over cards it already has.
      const cached = getFreshReelList<any>(queryClient, url);
      if (!cached) setIsLoading(true);
      try {
        const result = { data: cached ?? (await fetchReelList<any>(queryClient, url)) };
        if (signal.aborted) return;

        const newItems = result.data?.items ?? [];
        const nextPage = result.data?.nextPage ?? null;
        setHasNextPage(Boolean(nextPage));

        setData((prev) => {
          if (!prev || page === 1) return { items: newItems };
          const combined = [...prev.items, ...newItems];
          const uniqueItems = Array.from(new Map(combined.map((i) => [i.id, i])).values());
          return { items: uniqueItems };
        });
      } catch (err) {
        if (axios.isCancel(err) || signal.aborted) return;
        console.error("Error fetching products:", err);
      } finally {
          if (!signal.aborted) {
          setIsLoading(false);
          setHasInitiallyLoaded(true);
        }
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [page, requestConfig, requestKey, queryClient]);

  // Infinite scroll observer
  useEffect(() => {
    if (!paginate || !observerRef.current || !hasNextPage || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setPage((prev) => prev + 1);
      },
      { rootMargin: "300px" }
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isLoading, paginate]);

  const products = data?.items || [];
  const likedSet = useMyLikes(
    "products",
    Array.isArray(products) ? products.map((p: any) => p?.id) : []
  );
  const requestLimit = requestConfig.query.limit ?? FALLBACK_LIMIT;
  const isFirstLoad = isLoading && page === 1;
  const productsToRender = isFirstLoad
    ? new Array(requestLimit).fill(null)
    : products;

  const isCompactLayout = component === "rentplacePro" || component === "marketplace";

  if (!isLoading && hasInitiallyLoaded && productsToRender.length === 0) {
    if (hideWhenEmpty) {
      return null;
    }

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

  const resolveCreatorData = (product: Product) => {
    const productData = product as any;
    const creatorSource =
      typeof productData.user === "object" && productData.user
        ? productData.user
        : typeof productData.creator === "object" && productData.creator
          ? productData.creator
          : null;

    const userName =
      creatorSource?.user_name ??
      creatorSource?.username ??
      creatorSource?.name;

    if (!userName) {
      return undefined;
    }

    return {
      user_name: userName,
      id:
        typeof creatorSource?.id === "string"
          ? creatorSource.id
          : undefined,
    };
  };

  const resolveTagsData = (product: Product) => {
    const productData = product as any;

    if (!Array.isArray(productData.tags)) {
      return [] as string[];
    }

    return productData.tags
      .map((tag: any) =>
        typeof tag === "string" ? tag : tag?.name || tag?.value
      )
      .filter((tag: any): tag is string => typeof tag === "string" && tag.length > 0);
  };

  return (
    <>
      <section className={`${isCompactLayout ? "md:py-0 py-0" : "md:py-14 py-10"} w-full max-w-full`}>
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            {title && <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl">{title}</h3>}
            {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {viewAllHref && (!hasInitiallyLoaded || products.length > 4) && (
            <Link href={viewAllHref} prefetch={true}>
              <Button variant="secondaryContrast" size="sm" className={VIEW_ALL_BUTTON_CLASSNAME}>
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>

        {horizontal ? (
          <HorizontalScrollContainer
            cardWidth={280}
            gap={12}
            showGradients={true}
            autoScroll={false}
            pauseOnHover={true}
            matchMarketplaceGridCardWidth={true}
            showScrollButtons={true}
            className="relative mt-6"
          >
            {productsToRender.map((product, i) =>
              !product ? (
                <div
                  key={`placeholder-${i}`}
                  className={`${HORIZONTAL_PRODUCT_CARD_CLASSNAME} h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50`}
                  style={{ minWidth: 0 }}
                />
              ) : (
                <div key={product.id} className={HORIZONTAL_PRODUCT_CARD_CLASSNAME} style={{ minWidth: 0 }}>
                  <GlobalCard
                    id={product.id}
                    isProd
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    discountedPrice={(product as any).discountedPrice}
                    images={product.images}
                    listingCategory={product.listingCategory}
                    productCategory={product.productCategory}
                    isFeatured={product.isFeatured}
                    likes={getCachedLikeCount("products", product.id) ?? product.likes_length}
                    isLiked={likedSet.has(String(product.id))}
                    rating={product.rating}
                    href={`/product/${product.slug}`}
                    user={user}
                    isGuest={isGuest}
                    guestCurrency={guestCurrency}
                    buybtn
                    creator={resolveCreatorData(product)}
                    createdAt={product.createdAt}
                    productUserId={product.user_id}
                    tags={resolveTagsData(product)}
                    className="bg-card-responsive"
                    productCard={true}
                    compactPriceBadge={compactPriceBadge}
                    imageSizes={MARKETPLACE_CARD_IMAGE_SIZES}
                  />
                </div>
              )
            )}
            {paginate && isLoading && page > 1 && (
              Array.from({ length: 4 }).map((_, i) => (
                <div 
                  key={`skeleton-${i}`} 
                  className={cn(
                    "flex-shrink-0 animate-pulse rounded-xl bg-card/30 border border-border/50",
                    horizontal ? "w-[280px] h-[350px]" : "w-full h-[350px]"
                  )} 
                />
              ))
            )}

            {paginate && hasNextPage && !isLoading && <div ref={observerRef} className="w-10 flex-shrink-0" />}

            {paginate && !hasNextPage && hasInitiallyLoaded && productsToRender.length > 0 && !horizontal && (
              <div className="col-span-full w-full">
                <div className="flex justify-center items-center py-4">
                  <p className="text-muted-foreground text-sm">No more products to load.</p>
                </div>
              </div>
            )}
          </HorizontalScrollContainer>
        ) : (
          <div
            className={cn(
              "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-x-2 gap-y-4 mt-6 w-full max-w-full min-w-0 sm:px-0 place-items-center sm:place-items-start",
              compactPriceBadge ? "sm:gap-x-3 sm:gap-y-8" : "sm:gap-x-6 sm:gap-y-8",
            )}
          >
            {productsToRender.map((product, i) =>
              !product ? (
                <div key={`placeholder-${i}`} className="h-[350px] w-full bg-card/30 animate-pulse rounded-xl border border-border/50" />
              ) : (
                <GlobalCard
                  key={product.id}
                  id={product.id}
                  isProd
                  name={product.name}
                  description={product.description}
                  price={product.price}
                  discountedPrice={(product as any).discountedPrice}
                  images={product.images}
                  listingCategory={product.listingCategory}
                  productCategory={product.productCategory}
                  isFeatured={product.isFeatured}
                  likes={getCachedLikeCount("products", product.id) ?? product.likes_length}
                  isLiked={likedSet.has(String(product.id))}
                  rating={product.rating}
                  href={`/product/${product.slug}`}
                  user={user}
                  isGuest={isGuest}
                  guestCurrency={guestCurrency}
                  buybtn
                  creator={resolveCreatorData(product)}
                  createdAt={product.createdAt}
                  // profilecard
                  productUserId={product.user_id}
                  tags={resolveTagsData(product)}
                  className="bg-card-responsive"
                  productCard={true}
                  compactPriceBadge={compactPriceBadge}
                  imageSizes={MARKETPLACE_CARD_IMAGE_SIZES}
                />
              )
            )}

            {paginate && isLoading && page > 1 && (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={`skeleton-grid-${i}`} className="h-[350px] w-full bg-card/30 animate-pulse rounded-xl border border-border/50" />
              ))
            )}

            {paginate && hasNextPage && !isLoading && <div ref={observerRef} className="col-span-full h-10" />}

            {paginate && !hasNextPage && hasInitiallyLoaded && productsToRender.length > 0 && (
              <div className="col-span-full w-full">
                <div className="flex justify-center items-center py-4">
                  <p className="text-muted-foreground text-sm">No more products to load.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
};

export default ProductReel;
