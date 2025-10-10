"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useMediaQuery } from "@/app/hooks/use-media-query";


interface GlobalCardProps {
  // Common fields
  id: string;
  name: string;
  description: string;
  images: string[];
  href: string;
  user?: any;
  className?: string;

  // to choose which card you want blog or model etc.
  isBlog?: boolean;
  isModel?: boolean;
  isProd?: boolean;
  showCostInfo?: boolean;

  // Product-specific fields
  price?: number;
  category?: string;
  listingCategory?: string;
  productCategory?: any;

  // AI App-specific fields
  organization?: string;
  modelType?: string;
  modelName?: string;
  totalCost?: number;

  // Common optional fields
  isFeatured?: boolean;
  likes?: number;
  likes_length?: number;
  likes_user_id?: string[];
  rating?: number;
  isLiked?: boolean;

  // Additional details for popup
  creator?: {
    user_name?: string;
    id?: string;
  };
  createdAt?: string;
  time?:string;
  tags?: string[];

  // Callbacks
  onLikeClick?: (id: string) => void;
  onClick?: () => void;

  // Feature flags
  useCompactBadgeLayout?: boolean;
  inlineMeta?: boolean;
  useLegacyMetaBadge?: boolean;
}

const GlobalCard: React.FC<GlobalCardProps> = ({
  id,
  name,
  description,
  images,
  href,
  user,
  className,
  isBlog = false,
  isModel = false,
  isProd = false,
  showCostInfo = true,
  price = 0,
  category,
  listingCategory,
  productCategory,
  organization,
  modelType,
  modelName,
  totalCost = 0,
  isFeatured = false,
  likes = 0,
  likes_length = 0,
  likes_user_id = [],
  rating,
  isLiked: initialIsLiked = false,
  creator,
  createdAt,
  time,
  tags,
  onLikeClick,
  onClick,
  useCompactBadgeLayout = false,
  inlineMeta = false,
  useLegacyMetaBadge = false,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likeCount, setLikeCount] = useState(likes || likes_length || 0);
  const [loading, setLoading] = useState(false);
  // const [tooltipContentLoader, setTooltipContentLoader] = useState(false);
  //  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const displayRating = useMemo(() => {
    if (typeof rating === "number" && Number.isFinite(rating)) {
      return rating;
    }
    if (typeof rating === "string") {
      const parsed = Number(rating);
      return Number.isFinite(parsed) ? parsed : undefined;
    }
    return undefined;
  }, [rating]);

  const ratingValue = typeof displayRating === "number" && Number.isFinite(displayRating) ? displayRating : 0;

  // Determine if this is a product or AI app
  const isProduct =
    price !== undefined || category || listingCategory || productCategory;
  // const isAIApp = modelType || modelName || totalCost !== undefined
  const isAIApp =
    modelType !== undefined ||
    modelName !== undefined ||
    totalCost !== undefined;

  // Calculate final price
  const finalPrice = isAIApp ? (totalCost || 0) + (price || 0) : price || 0;

  // Get category label
  const categoryLabel = Array.isArray(productCategory)
    ? productCategory[0]?.label
    : productCategory?.label || category || listingCategory || "";

  const sanitizeText = (value?: string | null) => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    if (trimmed.length === 0) return undefined;
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return undefined;
    return trimmed;
  };

  const sanitizedModelType = sanitizeText(modelType);
  const sanitizedModelName = sanitizeText(modelName);
  const sanitizedOrganization = sanitizeText(organization);
  const sanitizedCategoryLabel = sanitizeText(categoryLabel);
  const sanitizedTags = Array.isArray(tags)
    ? tags
        .map((tag) => sanitizeText(tag))
        .filter((tag): tag is string => Boolean(tag))
    : undefined;

  const truncateLabel = (
    value?: string,
    { maxWords = 10, maxChars = 15 }: { maxWords?: number; maxChars?: number } = {}
  ) => {
    if (!value) return value;

    const words = value.split(/\s+/).filter(Boolean);
    let truncatedWords = words;
    let didTruncate = false;

    if (words.length > maxWords) {
      truncatedWords = words.slice(0, maxWords);
      didTruncate = true;
    }

    let result = truncatedWords.join(" ");

    if (result.length > maxChars) {
      result = result
        .slice(0, maxChars)
        .replace(/[\s\-_,.:;]+$/g, "")
        .trimEnd();
      didTruncate = true;
    }

    if (didTruncate || result.length < value.length) {
      return `${result}...`;
    }

    return result;
  };

  const formatLabel = useCompactBadgeLayout
    ? truncateLabel
    : (value?: string) => value;

  const imageArray = Array.isArray(images) ? images : [images];
  // Process images
  const validImages =
    imageArray
      ?.map((img: any) =>
        typeof img === "string" ? img : img?.image?.url || img?.url || img
      )
      .filter(Boolean) || [];

  const currentImage =
    validImages[currentImageIndex] ||
    `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;

  // Check if user has liked this item
  useEffect(() => {
    if (likes_user_id && user?.id) {
      setIsLiked(likes_user_id.includes(user.id));
    }
  }, [likes_user_id, user]);

  useEffect(() => {
    if (isDesktop) {
      setIsInfoOpen(false);
    }
  }, [isDesktop]);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user?.id) {
      toast.error("Please login to like this item");
      return;
    }

    setLoading(true);

    try {
      // Determine the correct API endpoint
      const endpoint = isProduct
        ? `${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/likes/${id}`
        : `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/likes/${id}`;

      const result = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        credentials: "include",
      });

      if (!result.ok) {
        console.log("Server error. Are you online?", result);
        return;
      }

      const body = await result.json();
      setLikeCount(body.likeCount);
      setIsLiked(body.isLikeUpdated);

      if (onLikeClick) {
        onLikeClick(id);
      }
    } catch (error) {
      console.error("Error liking item:", error);
      toast.error("Failed to update like");
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  };

  const handleInfoButtonInteraction = (event: React.PointerEvent<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isDesktop) {
      setIsInfoOpen((prev) => !prev);
    }
  };

  const handleInfoButtonPointerLeave = () => {
    if (!isDesktop) {
      setIsInfoOpen(false);
    }
  };

  // Handle mouse enter for hover effect
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  // Handle mouse leave for hover effect
  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // Dynamic border color for featured cards
  const getFeaturedBorderClass = () => {
    if (!isFeatured) return "";
    // For products and AI apps, use amber-pink gradient border to match featured tag
    return "border-1 border-violet-500/60 hover:border-pink-500 shadow-lg";
  };

  const infoContentBody = (
    <>
      <div className="mb-4 space-y-1">
        {name && (
          <h3 className="text-lg font-bold capitalize text-secondary-foreground">
            {name}
          </h3>
        )}
        {creator?.user_name && (
          <p className="text-sm opacity-90">@{creator.user_name}</p>
        )}
      </div>

      {sanitizedOrganization && (
        <div className="mb-1 text-sm">
          <span className="text-secondary-foreground">Organization: </span>
          <span className="text-muted-foreground">{sanitizedOrganization}</span>
        </div>
      )}

      {sanitizedModelName && (
        <div className="mb-1 text-sm">
          <span className="text-secondary-foreground">Model: </span>
          <span className="text-muted-foreground">{sanitizedModelName}</span>
        </div>
      )}

      {sanitizedModelType && (
        <div className="text-sm">
          <span className="text-secondary-foreground">Output Type: </span>
          <span className="text-muted-foreground">{sanitizedModelType}</span>
        </div>
      )}

      {description && (
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          {description.charAt(0).toUpperCase() + description.slice(1)}
        </p>
      )}

      <div className="mb-4 space-y-2 text-sm">
        {createdAt && (
          <div>
            <span className="text-muted-foreground">
              {new Date(createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
              })}
              {time && ` - ${time} mins`}
            </span>
          </div>
        )}

        {sanitizedTags && sanitizedTags.length > 0 && (
          <div>
            <span className="text-secondary-foreground">Tags: </span>
            <span className="text-muted-foreground">{sanitizedTags.join(", ")}</span>
          </div>
        )}
      </div>
    </>
  );

  // Handle tooltip open change
  //   const handleOpenChange = (open: boolean) => {
  //   if (open) {
  //     setTooltipContentLoader(true);
  //     timeoutRef.current = setTimeout(() => {
  //       setTooltipContentLoader(false);
  //     }, 500);
  //   } else {
  //     if (timeoutRef.current) {
  //       clearTimeout(timeoutRef.current);
  //     }
  //   }
  // };

  return (
    <TooltipProvider delayDuration={0}>
      {/* this element is added for best SEO ranking */}
      <div className="sr-only">
        <article>
          <header>
            {name && <h2>{name}</h2>}

            {creator?.user_name && (
              <section>
                <h3>Creator</h3>
                <p>{creator.user_name}</p>
              </section>
            )}

            {createdAt && (
              <section>
                <h3>Date Added</h3>
                <time dateTime={new Date(createdAt).toISOString()}>
                  {new Date(createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })}{time &&  ` - ${time} mins`}
                </time>
              </section>
            )}
          </header>

          {description && (
            <section>
              <h3>Description</h3>
              <p>
                {description.charAt(0).toUpperCase() + description.slice(1)}
              </p>
            </section>
          )}

          {modelName && (
            <section>
              <h3>Model Name</h3>
              <p>{modelName}</p>
            </section>
          )}
          {modelType && (
            <section>
              <h3>Model Type</h3>
              <p>{modelType}</p>
            </section>
          )}
          {organization && (
            <section>
              <h3>Organization</h3>
              <p>{organization}</p>
            </section>
          )}

          {tags && tags.length > 0 && (
            <section>
              <h3>Tags</h3>
              <p>{tags.join(", ")}</p>
            </section>
          )}
        </article>
      </div>

      {/* card component */}
      <div
        ref={cardRef}
        className={cn(
          "group relative overflow-hidden rounded-md bg-card transition-all duration-200 cursor-pointer will-change-transform w-full max-w-full min-w-0 sm:max-w-none",
          // Force mobile constraints
          "max-w-[calc(100vw-2rem)] sm:max-w-none",
          // Default border for non-featured cards
          !isFeatured &&
            "border-1 ",
          // Featured border styling that matches the featured tag colors
          getFeaturedBorderClass(),
          // Hover expansion effect - reduced scale to prevent overflow
          isHovered
            ? "transform:translate -translate-y-[5px] z-10 shadow-2xl"
            : "",
          className
        )}
        onClick={handleCardClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Link href={href} className="block">
          {/* Image Container - 75% of card height */}
          <Card
              key={id}
              className="grid overflow-hidden rounded-[26px] border border-border/40 bg-card/90 grid-rows-[auto_auto_1fr_auto]"
            >
              <div className="relative h-48 sm:h-60 overflow-hidden">
                <Tooltip
                  {...(isDesktop
                    ? {}
                    : {
                        open: isInfoOpen,
                        onOpenChange: (open: boolean) => setIsInfoOpen(open),
                      })}
                >
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleInfoButtonInteraction}
                      onPointerDown={handleInfoButtonInteraction}
                      onPointerUp={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                      }}
                      onPointerLeave={handleInfoButtonPointerLeave}
                      onBlur={handleInfoButtonPointerLeave}
                      className="absolute top-2 right-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-secondary-foreground/90 text-secondary shadow-md transition-all duration-200 hover:scale-105 min-h-0 min-w-0 aspect-square p-0 sm:h-9 sm:w-9"
                    >
                      <span className="font-bold leading-none text-[10px] sm:text-sm">i</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    align="start"
                    className="min-w-[250px] max-w-[280px] border-2 border-border bg-background px-3 pt-3 pb-2 text-muted-foreground sm:min-w-60 sm:max-w-xs sm:px-5 sm:pt-5"
                    sideOffset={10}
                  >
                    <div className="max-h-96 overflow-y-auto no-scrollbar">{infoContentBody}</div>
                  </TooltipContent>
                </Tooltip>

                <Image
                  src={currentImage || "./placeholder.svg"}
                  alt={name}
                  fill
                  className="object-cover rounded-3xl"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />

                {useLegacyMetaBadge ? (
                  ratingValue > 0 && (
                    <Badge
                      className="absolute bottom-1 right-2 z-20 flex items-center gap-1 px-2 text-xs font-medium shadow-sm"
                      variant="secondary"
                    >
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs font-medium text-white">{ratingValue.toFixed(1)}</span>
                      {isProd && (
                        <button
                          type="button"
                          onClick={handleLike}
                          disabled={loading}
                          className={cn(
                            "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-all duration-200",
                            "backdrop-blur-sm hover:bg-black/80",
                            isLiked ? "text-red-400" : "text-white",
                            loading && "opacity-50 cursor-not-allowed"
                          )}
                          aria-pressed={isLiked}
                        >
                          <Heart className={cn("h-3 w-3", isLiked ? "fill-red-400" : "text-white")} />
                          <span className="font-medium">{likeCount}</span>
                        </button>
                      )}
                    </Badge>
                  )
                ) : (
                  <div
                    className={cn(
                      "absolute bottom-1 right-2 z-20",
                      inlineMeta ? "flex" : "flex flex-col items-end gap-2"
                    )}
                  >
                    {inlineMeta ? (
                      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-card/80 px-2 py-1">
                        <Badge className="flex items-center gap-1 px-2 text-xs font-medium" variant="secondary">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-medium text-white">{ratingValue.toFixed(1)}</span>
                        </Badge>
                        <Badge className="px-0" variant="secondary">
                          <button
                            type="button"
                            onClick={handleLike}
                            disabled={loading || !isProd}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-all duration-200",
                              "hover:bg-black/80",
                              isLiked ? "text-red-400" : "text-white",
                              (loading || !isProd) && "opacity-50 cursor-not-allowed"
                            )}
                            aria-pressed={isLiked}
                          >
                            <Heart className={cn("h-3 w-3", isLiked ? "fill-red-400" : "text-white")} />
                            <span className="font-medium">{likeCount}</span>
                          </button>
                        </Badge>
                      </div>
                    ) : (
                      <>
                        <Badge className="flex items-center gap-1 px-2 text-xs font-medium" variant="secondary">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-medium text-white">{ratingValue.toFixed(1)}</span>
                        </Badge>
                        <Badge className="px-0" variant="secondary">
                          <button
                            type="button"
                            onClick={handleLike}
                            disabled={loading || !isProd}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-all duration-200",
                              "hover:bg-black/80",
                              isLiked ? "text-red-400" : "text-white",
                              (loading || !isProd) && "opacity-50 cursor-not-allowed"
                            )}
                            aria-pressed={isLiked}
                          >
                            <Heart className={cn("h-3 w-3", isLiked ? "fill-red-400" : "text-white")} />
                            <span className="font-medium">{likeCount}</span>
                          </button>
                        </Badge>
                      </>
                    )}
                  </div>
                )}

                {isBlog && createdAt && (
                  <Badge
                    className="absolute bottom-1 left-2 z-10 flex items-center gap-1 px-4 text-sm font-medium shadow-sm"
                    variant="secondary"
                  >
                    <span className="font-medium">
                      {new Date(createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "2-digit",
                        year: "numeric",
                      })}
                      {time ? ` - ${time} mins` : ""}
                    </span>
                  </Badge>
                )}

                <Badge
                  className={
                    useCompactBadgeLayout
                      ? "absolute top-2 left-2 z-10 inline-flex items-center gap-1 px-2 sm:px-3 text-[10px] sm:text-xs font-medium shadow-sm h-6 sm:h-7 whitespace-nowrap overflow-hidden text-ellipsis max-w-[70%]"
                      : "absolute top-2 left-2 z-10 flex items-center gap-1 px-3 sm:px-4 text-xs sm:text-sm font-medium shadow-sm max-w-[85%] overflow-hidden text-ellipsis whitespace-nowrap"
                  }
                  variant="secondary"
                >
                  {formatLabel(sanitizedModelType || sanitizedCategoryLabel || "General")}
                </Badge>
              </div>

              <CardContent className="mt-4">
                <div
                  className={cn(
                    "flex w-full",
                    useCompactBadgeLayout ? "items-center gap-2 justify-between" : "flex-col"
                  )}
                >
                  <h3
                    className={cn(
                      "font-bold text-sm sm:text-base text-foreground capitalize",
                      isBlog ? "line-clamp-2" : "line-clamp-1",
                      useCompactBadgeLayout ? "flex-1" : "mb-2"
                    )}
                  >
                    {name}
                  </h3>
                  {sanitizedModelName && (
                    <Badge
                      className={
                        useCompactBadgeLayout
                          ? "inline-flex items-center gap-1 px-2 sm:px-3 text-[10px] sm:text-xs font-medium shadow-sm h-6 sm:h-7 whitespace-nowrap overflow-hidden text-ellipsis max-w-[60%]"
                          : "mb-4 px-4 text-sm font-medium shadow-sm max-w-[85%] overflow-hidden text-ellipsis whitespace-nowrap"
                      }
                      variant="outline"
                    >
                      {formatLabel(sanitizedModelName)}
                    </Badge>
                  )}
                </div>
                {sanitizedOrganization && (
                  <Badge
                    className={
                      useCompactBadgeLayout
                        ? "mt-2 inline-flex items-center gap-1 px-2 sm:px-3 text-[10px] sm:text-xs font-medium shadow-sm h-6 sm:h-7 whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
                        : "mb-2 px-4 text-sm font-medium shadow-sm max-w-[85%] overflow-hidden text-ellipsis whitespace-nowrap"
                    }
                    variant="outline"
                  >
                    {formatLabel(sanitizedOrganization)}
                  </Badge>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <Badge
                  className="px-4 py-1.5 text-sm font-medium shadow-sm"
                  variant="secondary"
                >
                  {finalPrice === 0 ? (
                    <span className="text-green-200 mr-1">Free</span>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded text-sm font-bold ">
                      <Image
                        // src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        src="https://static.vecteezy.com/system/resources/previews/019/006/896/non_2x/gold-coin-icon-png.png"
                        alt="Coin"
                        width={14}
                        height={14}
                      />
                      {finalPrice % 1 !== 0 &&
                      finalPrice.toString().split(".")[1].length > 5
                        ? finalPrice.toFixed(5)
                        : finalPrice}
                    </span>
                  )}
                </Badge>

                <Badge
                  className="px-4 py-1.5 text-sm font-medium shadow-sm"
                  variant="default"
                >
                  <span className="text-ring mr-1">✦</span> Try
                </Badge>
              </CardFooter>
            </Card>
        </Link>
      </div>
    </TooltipProvider>
  );
};

// Export the GlobalCard component
export { GlobalCard };
export default GlobalCard


