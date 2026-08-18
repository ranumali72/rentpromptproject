"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader, SectionDivider } from "./ui/typography";
import GlobalCard from "@/app/card";
import HorizontalScrollContainer from "./ui/HorizontalScrollContainer"; // Import the new component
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
}

const FALLBACK_LIMIT = 4;

const RappReel = (props: RappReelProps) => {
  const { title, subtitle, href, query, user, description, mobileSingleCard } =
    props;

  // Guest price localization (display-only): same mechanism as the Product
  // Slug Page (lib/utils/guestCurrency.ts) — India → INR, elsewhere → USD,
  // logged-in users keep the Joule price.
  const { user: contextUser } = useUser();
  const isGuest = !(contextUser || user);
  const visitorCountry = useGuestCountry(isGuest);
  const guestCurrency = guestCurrencyForCountry(visitorCountry);

  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef(null);
  const [selectedItem, setSelectedItem] = useState(null);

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
          if (values === undefined || values === null) {
            console.warn(`Skipping undefined/null filter: ${key}`);
            return;
          }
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
  }, [query]);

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
            {map.map((rapp, i) => {
              if (!rapp) {
                return (
                  <div
                    key={`rapp-placeholder-${i}`}
                    className="flex-none w-[calc(100vw-2rem)] min-w-[calc(100vw-2rem)] sm:w-[300px] sm:min-w-[300px] h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50 horizontal-scroll-item"
                  />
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
                  // className="flex-none w-[calc(0.7*(100vw-2rem))] min-w-[calc(0.7*(100vw-2rem))] sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item"
                  className={`flex-none ${
                    mobileSingleCard
                      ? "w-[80vw] min-w-[80vw] max-w-[300px]" // mobile-friendly card, same size as desktop
                      : "w-[calc(0.7*(100vw))] min-w-[calc(0.7*(100vw-2rem))]" // default multiple cards
                  } sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item `}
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
                    profilecard={true}
                    useCompactBadgeLayout
                    useLegacyMetaBadge
                    footerClass="pb-0"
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

export default RappReel;
