"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import { PageHeader, SectionDivider } from "./ui/typography";
import GlobalCard from "@/app/card";
import { Badge } from "./ui/badge";
import { useMyLikes, getCachedLikeCount } from "@/hooks/useMyLikes";
import { useUser } from "@/app/context/UserContext";
import { useGuestCountry } from "@/app/hooks/use-guest-country";
import { guestCurrencyForCountry } from "@/lib/utils/guestCurrency";

interface RappReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  query: TQueryValidator;
  user: User;
  description?: string;
  mobileSingleCard?: boolean;
  compactGap?: boolean;
}

const FALLBACK_LIMIT = 4;

const RappReel = (props: RappReelProps) => {
  const { title, subtitle, href, query, user, description, mobileSingleCard, compactGap } =
    props;

  // Guest price localization (display-only): same mechanism as the Product
  // Slug Page (lib/utils/guestCurrency.ts) — India → INR, elsewhere → USD,
  // logged-in users keep the Joule price.
  const { user: contextUser } = useUser();
  const isGuest = !(contextUser || user);
  const visitorCountry = useGuestCountry(isGuest);
  const guestCurrency = guestCurrencyForCountry(visitorCountry);

  const [data, setData] = useState<any>();
  // Starts true: with `false` the very first render (before the fetch effect ran)
  // fell through to the "No apps available" message, which flashed before the
  // skeleton on every load.
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef(null);
  const [selectedItem, setSelectedItem] = useState(null);

  // Below the fold on the home page: fetch once the user approaches the reel
  // instead of on mount (same pattern as ProductReel). The skeleton reserves the
  // row's height until then, so nothing shifts when the data lands.
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldLoad = useInViewOnce(sectionRef);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      if (direction === "left") {
        scrollRef.current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      } else if (direction === "right") {
        scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    }
  };

  const handleItemClick = (rapp) => {
    setSelectedItem(rapp);
  };

  useEffect(() => {
    if (!shouldLoad) return;
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams();
        const validQuery = (
          query && typeof query === "object" ? query : {}
        ) as any;
        if (validQuery.sort) params.append("sort", validQuery.sort);
        params.append(
          "limit",
          validQuery.limit?.toString() ?? FALLBACK_LIMIT.toString()
        );
        if (validQuery.page) params.append("page", validQuery.page.toString());

        // Handle filters within query
        const filters = {
          category: validQuery.category,
          price: validQuery.price,
          name: validQuery.name,
          model: validQuery.model,
          tags: validQuery.tags,
          generationType: validQuery.generationType,
        };

        // Validate and serialize filters
        if (!filters || typeof filters !== "object") {
          console.error("Invalid filters object:", filters);
          throw new Error("Filters must be a valid object");
        }

        Object.entries(filters).forEach(([key, values]) => {
          // Unset filters are normal (e.g. the homepage reel passes none).
          if (values === undefined || values === null) return;
          const filterValues = Array.isArray(values)
            ? values
            : typeof values === "string"
            ? [values]
            : [];
          if (filterValues.length === 0) {
            console.warn(`Skipping empty filter: ${key}`);
            return;
          }
          filterValues.forEach((value) => {
            if (value !== undefined && value !== null && value !== "") {
              params.append(`filters[${key}][]`, value.toString());
            }
          });
        });

        // Add other query parameters
        Object.entries(validQuery).forEach(([key, value]) => {
          if (
            ![
              "sort",
              "limit",
              "page",
              "category",
              "price",
              "name",
              "model",
              "tags",
              "generationType",
            ].includes(key) &&
            value !== undefined &&
            value !== null &&
            value !== ""
          ) {
            params.append(key, value.toString());
          }
        });

        const queryString = params.toString();
        const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-all-apps?${queryString}`;

        const result = await axios.get(url, {
          headers: {
            "Content-Type": "application/json",
          },
        });

        setData(result?.data);
      } catch (error: any) {
        console.error(
          "Error fetching rapps:",
          error.response?.data || error.message
        );
        setError(error.response?.data?.error || "Failed to fetch rapps");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [query, shouldLoad]);

  const rapps = data ? data?.items : [];

  // Per-user liked state (apps). Fetched from the uncached my-likes endpoint;
  // the cached list payload no longer ships like user-id arrays.
  const likedSet = useMyLikes(
    "rapps",
    Array.isArray(rapps) ? rapps.map((r: any) => r?.id) : []
  );

  let map: (Rapp | null)[] = [];

  if (rapps && rapps.length) {
    map = rapps;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  if (!isLoading && error) {
    return <div className="text-center text-white py-6">Error: {error}</div>;
  }

  if (!isLoading && rapps.length === 0) {
    return (
      <div className="text-center text-white py-6">
        No apps available, try another filter.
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
            {map.slice(0, 12).map((rapp, i) => {
            const itemWrapperClass = mobileSingleCard
              ? "shrink-0 w-[78%] max-w-[320px] snap-start sm:w-auto sm:max-w-none sm:shrink"
              : "";
            const hiddenClass =
              !mobileSingleCard && i >= 8 ? "hidden sm:block" : "";
            if (!rapp) {
              return (
                <div
                  key={`rapp-placeholder-${i}`}
                  className={`${itemWrapperClass} ${hiddenClass}`}
                >
                  <div className="h-[350px] w-full bg-card/30 animate-pulse rounded-xl border border-border/50" />
                </div>
              );
            }

              // Process rapp images
              const validUrls = (rapp?.images ?? [])
                .map((entry: any) => {
                  if (!entry) return null;

                  if (typeof entry === "string") return entry;

                  if (typeof entry?.url === "string") return entry.url;
                  if (typeof entry?.image === "string") return entry.image;

                  const imageObj = entry?.image;
                  if (typeof imageObj?.url === "string") return imageObj.url;

                  const sizes = imageObj?.sizes ?? entry?.sizes;
                  const sizeUrl =
                    sizes?.card?.url ??
                    sizes?.thumbnail?.url ??
                    sizes?.preview?.url;
                  if (typeof sizeUrl === "string") return sizeUrl;

                  return null;
                })
                .filter(
                  (url: any): url is string =>
                    typeof url === "string" && url.length > 0
                );

              // Process creator data
              const creatorData =
                typeof rapp.creator === "object" && rapp.creator
                  ? {
                      user_name: rapp.creator.user_name,
                      id: rapp.creator.id,
                    }
                  : undefined;

              // Process tags data
              const tagsData = rapp.tags
                ?.map((tag: any) =>
                  typeof tag === "string" ? tag : tag?.name || tag?.value
                )
                .filter(Boolean) as string[];

              const modelNameValue =
                typeof rapp.model === "object" && rapp.model
                  ? rapp.model?.name
                  : (rapp as any).modelName ?? rapp.model ?? "";

              const rappData = rapp as any;

              // Get likes count - backend returns likes_length or likesCount
              const resolvedLikesCount =
                rappData.likes_length ?? rappData.likesCount ?? 0;

              const ratingsArray = Array.isArray(rapp.userRatings)
                ? rapp.userRatings.filter(Boolean)
                : [];

              const derivedRating = (() => {
                if (typeof rapp.rating === "number" && rapp.rating > 0) {
                  return rapp.rating;
                }
                if (typeof rapp.rating === "string") {
                  const parsed = Number(rapp.rating);
                  if (Number.isFinite(parsed) && parsed > 0) {
                    return parsed;
                  }
                }
                if (!ratingsArray.length) return undefined;
                const total = ratingsArray.reduce((sum: number, entry: any) => {
                  if (!entry) return sum;
                  const ratingValue =
                    typeof entry === "number"
                      ? entry
                      : typeof entry === "object" && entry !== null
                      ? Number(entry.rating ?? 0)
                      : 0;
                  return sum + (Number.isFinite(ratingValue) ? ratingValue : 0);
                }, 0);
                const average = total / ratingsArray.length;
                return average > 0 ? average : undefined;
              })();

              return (
                <div
                  key={`rapp-${i}`}
                  className={`${itemWrapperClass} ${hiddenClass}`}
                >
                  <GlobalCard
                    id={rapp.id}
                    name={rapp.name}
                    isProd={true}
                    isAiApp={true}
                    description={rapp.description}
                    totalCost={rapp.totalCost}
                    price={rapp.price}
                    costPerSecond={rapp.costPerSecond}
                    commission={rapp.commission}
                    settings={rapp.settings}
                    appCost={rapp.appCost}
                    images={validUrls}
                    modelType={rapp.modelType}
                    modelName={modelNameValue}
                    isFeatured={rapp.isFeatured}
                    likes={getCachedLikeCount("rapps", rapp.id) ?? resolvedLikesCount}
                    isLiked={likedSet.has(String(rapp.id))}
                    rating={derivedRating}
                    href={`/ai-apps/${rapp.slug}`}
                    user={user}
                    isGuest={isGuest}
                    guestCurrency={guestCurrency}
                    creator={creatorData}
                    createdAt={rapp.createdAt}
                    tags={tagsData}
                    onClick={() => handleItemClick(rapp)}
                    className="h-full"
                    imageFillMode="blur"
                    profilecard={true}
                    useCompactBadgeLayout
                    useLegacyMetaBadge
                    footerClass="pb-0"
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
                    View All Apps <ChevronRight className="h-4 w-4" />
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

export default RappReel;
