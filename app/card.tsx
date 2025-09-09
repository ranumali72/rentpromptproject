"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star, Info } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
// import { TooltipArrow } from "@radix-ui/react-tooltip";

// Global Card Component for Products and AI Apps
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
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likeCount, setLikeCount] = useState(likes || likes_length || 0);
  const [loading, setLoading] = useState(false);
  // const [tooltipContentLoader, setTooltipContentLoader] = useState(false);
  //  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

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
    return "border-2 border-amber-500 hover:border-pink-500 shadow-lg shadow-amber-500/20 hover:shadow-pink-500/20";
  };

  // // Handle tooltip open change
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
            "border-2 border-border/50 hover:border-border hover:shadow-md",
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
          <div className="relative h-48 sm:h-60 overflow-hidden">
            <Image
              src={currentImage || "/placeholder.svg"}
              alt={name}
              fill
              className="object-cover "
              // transition-transform duration-200 group-hover:scale-105
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />

            {/* Rating - Top right like PromptBase */}
            {rating && rating > 0 && (
              <div className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1">
                <span className="font-medium text-white text-xs">
                  {rating.toFixed(1)}
                </span>
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              </div>
            )}

            {/* Like Button - Bottom left corner */}
            {isProd && (
              <button
                onClick={handleLike}
                disabled={loading}
                className={cn(
                  "absolute bottom-3 left-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-200",
                  "bg-black/70 backdrop-blur-sm hover:bg-black/80",
                  isLiked ? "text-red-400" : "text-white",
                  loading && "opacity-50 cursor-not-allowed"
                )}
              >
                <Heart className={cn("w-3 h-3", isLiked && "fill-red-400")} />
                <span className="font-medium">{likeCount}</span>
              </button>
            )}
            {isBlog && createdAt && (
              <span
                className={cn(
                  "absolute bottom-2 left-2 z-10 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-200 bg-accent/70 backdrop-blur-sm hover:bg-accent/80"
                )}
              >
                <span className="font-medium">
                  {new Date(createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })}{" "}{time &&  ` - ${time} mins`}
                </span>
              </span>
            )}

            {/* Info Icon - Top right corner (appears on hover) - HIDDEN */}
            <div
              className={cn(
                "absolute top-2 right-2 sm:top-3 sm:right-3 z-50 transition-all duration-200 !hidden"
              )}
            >
              {/* onOpenChange={handleOpenChange}, for future use */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    className="flex items-center justify-center w-5 h-5 sm:w-7 sm:h-7 backdrop-blur-sm rounded-full transition-all text-secondary bg-secondary-foreground hover:scale-105 duration-100 flex-shrink-0 z-50 relative"
                  >
                    <span className="material-icons font-bold text-xs sm:text-sm leading-none flex items-center justify-center">i</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  align="center"
                  className="max-w-[280px] sm:max-w-xs min-w-[250px] sm:min-w-60 px-3 sm:px-5 pt-3 sm:pt-5 pb-2 text-muted-foreground bg-background border-2 border-border"
                  sideOffset={10}
                >
                  <div className="max-h-96 overflow-y-auto no-scrollbar">
                    {/* Tooltip content loader */}
                    {/* {tooltipContentLoader ? (
                    <div className="flex space-x-1">
                       
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-2 h-2 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                          style={{
                            animation: `bounce 1.4s ease-in-out ${i * 0.16}s infinite both`,
                          }}
                        />
                      ))}
                    </div>
                  ) : ( */}
                    {/* <TooltipArrow className="bg-red-500" /> */}
                    <div className="space-y-1 mb-4">
                      {name && (
                        <h3 className="text-lg text-secondary-foreground font-bold leading-tight capitalize">
                          {name}
                        </h3>
                      )}
                      {creator?.user_name && (
                        <p className="text-sm opacity-90">
                          Creator: {creator.user_name}
                        </p>
                      )}
                    </div>

                    {organization && (
                      <div className="text-sm mb-1">
                        <span className="text-secondary-foreground">
                          Organization:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {organization}
                        </span>
                      </div>
                    )}

                    {modelName && (
                      <div className="text-sm mb-1">
                        <span className="text-secondary-foreground">
                          Model Name:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {modelName}
                        </span>
                      </div>
                    )}

                    {modelType && (
                      <div className="text-sm">
                        <span className="text-secondary-foreground">
                          Model Type:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {modelType}
                        </span>
                      </div>
                    )}

                    {description && (
                      <p className="text-sm text-muted-foreground mb-4 mt-2">
                        {description.charAt(0).toUpperCase() +
                          description.slice(1)}
                      </p>
                    )}

                    {/* Info Sections */}
                    <div className="space-y-2 mb-4 text-sm">
                      {createdAt && (
                        <div>
                          <span className="text-secondary-foreground">
                            Date Added:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {new Date(createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "2-digit",
                              year: "numeric",
                            })}{time &&  ` - ${time} mins`}
                          </span>
                        </div>
                      )}

                      {tags && tags.length > 0 && (
                        <div>
                          <span className="text-secondary-foreground">
                            Tags:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {tags.join(", ")}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* )} */}
                </TooltipContent>
              </Tooltip>
            </div>

            {/* Featured Badge - Move to bottom right when like button is present */}
            {isFeatured && (
              <div className="absolute bottom-2 right-2 z-10">
                <span className="text-xs font-bold bg-gradient-to-r from-amber-500 to-pink-500 text-white px-2 py-1 rounded-full shadow-lg">
                  FEATURED
                </span>
              </div>
            )}
          </div>

          {/* Content Section - 25% of card height */}
          <div className="px-4 pt-3 pb-3 sm:p-4 space-y-2 sm:space-y-3 w-full max-w-full overflow-hidden min-w-0">
            {/* Model/Category Label */}
            <div className="w-full flex items-start justify-between gap-1 px-0 min-w-0 overflow-hidden">
              {/* Also used if we have to display organization */}
              {modelName && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="border-none capitalize text-xs px-1 py-1 flex-shrink-0"
                >
                  {modelName}
                </Button>
              )}

              {organization && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="border-none capitalize text-xs px-1 py-1 flex-shrink-0"
                >
                  {organization}
                </Button>
              )}

              <Button
                variant="secondary"
                size="sm"
                className="border-none capitalize text-xs px-1 py-1 flex-shrink-0"
              >
                {modelType || categoryLabel || "General"}
              </Button>
            </div>

            {/* Product Name */}
            <h3
              className={`font-bold text-sm sm:text-base text-secondary-foreground ${isBlog ? "line-clamp-2" : "line-clamp-1"} leading-tight pt-1 sm:pt-2 capitalize`}
            >
              {name}
            </h3>

            {/* Price Badge */}
            <div
              className={`flex items-center justify-between gap-1 mt-auto pt-0 sm:pt-0 w-full max-w-full overflow-hidden px-0 min-w-0`}
            >
              {showCostInfo && (
                <div className="flex items-center flex-shrink-0 max-w-[50%] overflow-hidden min-w-0">
                  {finalPrice === 0 ? (
                    <span className="inline-flex items-center px-1 py-1 rounded text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      FREE
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-1 py-1 rounded text-xs font-bold border-[1px] border-border/80 text-muted-foreground">
                      <Image
                        // src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        src="https://static.vecteezy.com/system/resources/previews/019/006/896/non_2x/gold-coin-icon-png.png"
                        alt="Coin"
                        width={10}
                        height={10}
                      />
                      {finalPrice % 1 !== 0 &&
                      finalPrice.toString().split(".")[1].length > 5
                        ? finalPrice.toFixed(5)
                        : finalPrice}
                    </span>
                  )}
                </div>
              )}
              {(isProd || isModel) && (
                <Button
                  variant="secondaryContrast"
                  size="sm"
                  className="text-muted-foreground px-1 font-medium text-xs h-6 flex-shrink-0 max-w-[50%] overflow-hidden min-w-0"
                >
                  Try now
                </Button>
              )}
            </div>
          </div>
        </Link>
      </div>
    </TooltipProvider>
  );
};

// Export the GlobalCard component
export { GlobalCard };
export default GlobalCard;
