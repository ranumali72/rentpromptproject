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
  images?: any;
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
  time?: string;
  tags?: string[];

  // Callbacks
  onLikeClick?: (id: string) => void;
  onClick?: () => void;
  customButtonText?: string;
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
  likes,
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
  customButtonText,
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

  const imageArray = Array.isArray(images) ? images : [images];
  // Process images
  const validImages: string[] = imageArray
    .map((img: any) => {
      if (!img) return null;

      // Priority: url > image.url > sizes.card > sizes.thumbnail > sizes.tablet
      if (typeof img.url === "string" && img.url !== "null") return img.url;
      if (typeof img.image?.url === "string") return img.image.url;

      if (img.sizes) {
        if (typeof img.sizes.card === "string" && img.sizes.card !== "null")
          return img.sizes.card;
        if (
          typeof img.sizes.thumbnail === "string" &&
          img.sizes.thumbnail !== "null"
        )
          return img.sizes.thumbnail;
        if (typeof img.sizes.tablet === "string" && img.sizes.tablet !== "null")
          return img.sizes.tablet;
      }

      return null; // invalid image
    })
    .filter(Boolean);
  const currentImage =
    validImages[0] ||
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
    const prevLiked = isLiked;
    const prevCount = likeCount;

    setIsLiked(!prevLiked);
    setLikeCount(prevCount + (prevLiked ? -1 : 1));
    try {
      // Determine the correct API endpoint
      const endpoint = isProduct
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/likes/${id}`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/likes/${id}`;

      const result = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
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
      setIsLiked(prevLiked);
      setLikeCount(prevCount);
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
    return "border border-violet-500/60 hover:border-pink-500 shadow-lg";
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
                  })}
                  {time && ` - ${time} mins`}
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
          "group relative overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] transition-all duration-200 cursor-pointer will-change-transform w-full max-w-full min-w-0 sm:max-w-none",
          // Force mobile constraints
          "max-w-[calc(100vw-2rem)] sm:max-w-none",
          // Featured border styling that matches the featured tag colors
          getFeaturedBorderClass(),
          // Hover elevation without breaking layout
          isHovered ? "-translate-y-1 shadow-2xl" : "shadow-sm",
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
            className="grid grid-rows-[auto_auto_1fr_auto] !border-none !bg-transparent !shadow-none !rounded-none"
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
                      className="absolute top-2 right-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-secondary-foreground/90 text-secondary shadow-md transition-all duration-200 hover:scale-105 sm:h-9 sm:w-9"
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

                <div className="absolute bottom-1 right-2 z-20 flex items-center gap-2">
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
                  className="absolute top-2 left-2 z-10 flex items-center gap-1 px-3 sm:px-4 text-xs sm:text-sm font-medium shadow-sm"
                  variant="secondary"
                >
                  {sanitizedModelType || sanitizedCategoryLabel || "General"}
                </Badge>
              </div>

              <CardContent className="mt-4">
                {sanitizedModelName && (
                  <Badge className="mb-4 px-4 text-sm font-medium shadow-sm" variant="outline">
                    {sanitizedModelName}
                  </Badge>
                )}
                {sanitizedOrganization && (
                  <Badge className="mb-2 px-4 text-sm font-medium shadow-sm" variant="outline">
                    {sanitizedOrganization}
                  </Badge>
                )}
                <h3 className={`font-bold text-sm sm:text-base text-foreground ${isBlog ? "line-clamp-2" : "line-clamp-1"} capitalize`}>
                  {name}
                </h3>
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
                    </span>)}
                  </Badge>

                <Badge
                  className="px-4 py-1.5 text-sm font-medium shadow-sm"
                  variant="default"
                  >
                  <span className="text-ring mr-1">✦</span> {customButtonText || "Try"}
                </Badge> 
              </CardFooter>                            
            </Card>
        </Link>
      </div>
    </TooltipProvider>
  );
};

export { GlobalCard };
export default GlobalCard;
