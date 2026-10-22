"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Eye, Flame, Heart, Star } from "lucide-react";
import { toast } from "sonner";
import { cn, isVideoUrl } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import BuyNowProductWrapper from "@/components/BuyNowProductWrapper";
import { useRedirectToSignIn } from "./utils/redirectToSignIn";
import { useUser } from "@/app/context/UserContext";
import { setCachedLike, setCachedLikeCount } from "@/hooks/useMyLikes";
import { formatGuestPrice, GuestCurrency } from "@/lib/utils/guestCurrency";

const DEFAULT_CARD_IMAGE_SIZES =
  "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw";

// Real card widths in the marketplace grids / reels (inside the 1350px Container):
// 1 column (or an 80vw reel card) below 640px, 2 columns from 640px, 3 from 768px,
// 4 from 1280px. The default above asks for a third of the viewport even when four
// cards share a row, i.e. ~475px of image for a ~320px card at 1440px wide.
export const MARKETPLACE_CARD_IMAGE_SIZES =
  "(max-width: 639px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 34vw, 25vw";

interface GlobalCardProps {
  // Common fields
  id: string;
  rentproductId?: string;
  name: string;
  description: string;
  images: any;
  href: string;
  user?: any;
  className?: string;

  // to choose which card you want blog or model etc.
  isBlog?: boolean;
  isModel?: boolean;
  isProd?: boolean;
  isWorkshop?: boolean;
  isAiApp?: boolean;
  showCostInfo?: boolean;

  // Product-specific fields
  price?: number;
  discountedPrice?: number;
  category?: any;
  listingCategory?: string;
  productCategory?: any;

  // AI App-specific fields
  organization?: string;
  modelType?: string;
  modelName?: string;
  totalCost?: number;
  costPerSecond?: number;
  commission?: number;
  settings?: Record<string, any>;
  appCost?: number;

  // Common optional fields
  isFeatured?: boolean;
  // Show a "FEATURED" label badge on the image (opt-in; used by academy cards)
  showFeaturedBadge?: boolean;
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
  buybtn?: Boolean;
  productUserId?: any;
  productCard?: boolean;
  compactPriceBadge?: boolean;
  // Callbacks
  onLikeClick?: (id: string) => void;
  onLikeChange?: (newCount: number, isLiked: boolean) => void;
  onClick?: () => void;
  customButtonText?: string;
  profilecard?: boolean;

  // Layout flags (legacy support)
  useCompactBadgeLayout?: boolean;
  useLegacyMetaBadge?: boolean;
  footerClass?: string;
  rupee?: boolean;
  imageFillMode?: string;
  hideActionButton?: boolean;
  showDateInFooter?: boolean;
  fullHeightImage?: boolean;
  showDateOnHover?: boolean;
  votes?: number;
  hideInfoIcon?: boolean;

  // Guest price localization (display-only): when the caller has already
  // detected the visitor's country (see lib/utils/guestCurrency.ts, same
  // mechanism as the Product Slug Page), pass it down so the Joule price
  // badge renders in the guest's local currency instead of raw Joules.
  // Logged-in users / callers that don't pass these keep the Joule display.
  isGuest?: boolean;
  guestCurrency?: GuestCurrency;

  // Disable the on-hover lift/shadow/z-index pop (translate-y + shadow-2xl).
  // Needed in tight grids (e.g. the home page single-row sections) where the
  // gap isn't wide enough for the pop to avoid visually overlapping neighbors.
  disableHoverLift?: boolean;

  // The `sizes` hint for the card image. Defaults to the historical value; grids
  // that know their real column widths (the marketplace reels) pass a tighter one
  // so the browser picks a smaller srcset candidate for the same on-screen size.
  imageSizes?: string;
}
interface WorkshopSchedule {
  id: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  timezone: string;
  availableSeats: number;
  totalSeats: number;
}

interface Course {
  id: string;
  title: string;
  description?: string | any[];
  shortDescription?: string;
  cost: number;
  isFree?: boolean;
  level?: string;
  slug?: string;
  status?: string; // Added for validation
  instructor?: {
    name: string;
    bio?: string;
    image?: string | { url?: string }; // Can be string or object
  };
  attachment?: any[];
  time?: string;
  type?: string[];
  isFeatured?: boolean;
  image?: string;
  thumbnail?: string | { url?: string }; // Add thumbnail field
  whatYouWillLearn?: { point: string }[];
  prerequisites?: { point: string }[];
  isWorkshop?: boolean;
  workshopSchedules?: WorkshopSchedule[];
  location?: {
    type: "online" | "in-person" | "hybrid";
    address?: string;
    meetingLink?: string;
  };
  brochureUrl?: string;
}

const GlobalCard: React.FC<GlobalCardProps> = ({
  id,
  name,
  rentproductId,
  description,
  images,
  href,
  user: propUser,
  className,
  imageFillMode,
  isBlog = false,
  isModel = false,
  isProd = false,
  isWorkshop = false,
  rupee = false,
  isAiApp = false,
  showCostInfo = true,
  price = 0,
  discountedPrice,
  category,
  listingCategory,
  productCategory,
  organization,
  modelType,
  modelName,
  totalCost = 0,
  costPerSecond = 0,
  commission = 0,
  settings = {},
  appCost = 0,
  productUserId,
  isFeatured = false,
  showFeaturedBadge = false,
  likes,
  likes_length,
  likes_user_id = [],
  rating,
  isLiked: initialIsLiked = false,
  creator,
  createdAt,
  time,
  tags,
  onLikeClick,
  onLikeChange,
  onClick,
  customButtonText,
  buybtn,
  profilecard,
  productCard,
  compactPriceBadge = false,
  footerClass,
  hideActionButton = false,
  showDateInFooter = false,
  fullHeightImage = false,
  showDateOnHover = false,
  votes = 0,
  hideInfoIcon = false,
  isGuest = false,
  guestCurrency,
  disableHoverLift = false,
  imageSizes = DEFAULT_CARD_IMAGE_SIZES,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likeCount, setLikeCount] = useState(likes || likes_length || 0);
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const redirectToSignIn = useRedirectToSignIn();
  const { user: contextUser } = useUser();
  const activeUser = contextUser || propUser;

  const cardRef = useRef<HTMLDivElement>(null);

  // Determine if this is a product or AI app
  const isProduct = !!(productCategory || listingCategory);

  const isAIApp =
    modelType !== undefined ||
    modelName !== undefined ||
    totalCost !== undefined;

  // Calculate final price
  const sanitizeNumeric = (value: number | string | null | undefined) => {
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : 0;
    }
    if (typeof value === "string") {
      const parsed = parseFloat(value);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  };

  const resolvedPrice = sanitizeNumeric(price);
  const resolvedDiscountedPrice = sanitizeNumeric(discountedPrice);
  const effectivePrice =
    resolvedDiscountedPrice > 0 && resolvedDiscountedPrice < resolvedPrice
      ? resolvedDiscountedPrice
      : resolvedPrice;
  const resolvedTotalCost = sanitizeNumeric(totalCost);
  const finalPrice = isAIApp
    ? resolvedTotalCost + effectivePrice
    : effectivePrice;

  const toPlainText = (value: string | null | undefined) =>
    (value || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/\s+/g, " ")
      .trim();

  const plainDescription = toPlainText(description);
  const normalizedTags = Array.isArray(tags)
    ? tags
        .map((tag) => toPlainText(tag))
        .filter(
          (tag): tag is string => typeof tag === "string" && tag.length > 0,
        )
    : [];

  // Get category label
  const rawCategoryLabel = Array.isArray(productCategory)
    ? productCategory[0]?.label
    : productCategory?.label || category || listingCategory || "";
  const categoryLabel =
    rawCategoryLabel?.toLowerCase() === "code"
      ? "Workflow"
      : rawCategoryLabel?.toLowerCase() === "course or guide"
        ? "Guide"
        : rawCategoryLabel?.toLowerCase() === "other digital products"
          ? "Other"
          : rawCategoryLabel;

  const imageArray = Array.isArray(images) ? images : [images];
  // Process images
  const validImages =
    imageArray
      ?.map((img: any) =>
        // An image whose media doc is gone has no url; drop it so the placeholder shows
        // instead of passing the object itself to <Image src>.
        typeof img === "string" ? img : img?.image?.url || img?.url || null,
      )
      .filter(Boolean) || [];

  const currentImage =
    validImages[currentImageIndex] ||
    `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;

  // Liked state is now provided by the parent via the `isLiked` prop for ALL
  // item types (apps, products, blogs). The per-user liked subset comes from a
  // separate, uncached endpoint (see useMyLikes) — we no longer derive it from
  // a `likes_user_id` array, which is no longer shipped on the public payload.
  useEffect(() => {
    setIsLiked(initialIsLiked);
  }, [initialIsLiked]);

  // Keep the displayed count in sync when the parent passes a new value (fresh
  // fetch or a cached like-count override). Without this, likeCount stays frozen
  // at its initial useState value, so the heart can flip via `initialIsLiked`
  // while the number lags behind on back-navigation.
  useEffect(() => {
    setLikeCount(likes ?? likes_length ?? 0);
  }, [likes, likes_length]);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!activeUser?.id) {
      redirectToSignIn();
      return;
    }

    // Save previous state for potential rollback
    const previousIsLiked = isLiked;
    const previousLikeCount = likeCount;

    // Optimistically update the UI states immediately
    const optimisticIsLiked = !previousIsLiked;
    const optimisticLikeCount = Math.max(
      0,
      previousLikeCount + (optimisticIsLiked ? 1 : -1),
    );

    setIsLiked(optimisticIsLiked);
    setLikeCount(optimisticLikeCount);

    // Call onLikeChange immediately to update parent state optimistically
    if (onLikeChange && activeUser?.id) {
      onLikeChange(optimisticLikeCount, optimisticIsLiked);
    }

    setLoading(true);

    try {
      const endpoint = isBlog
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/likes/${id}`
        : isProduct
          ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/likes/${id}`
          : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/rappsLikes/${
              rentproductId || id
            }`;
      const method = isBlog || isProduct ? "PATCH" : "GET";
      const result = await fetch(endpoint, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!result.ok) {
        // Rollback state if server returns error
        setIsLiked(previousIsLiked);
        setLikeCount(previousLikeCount);
        if (onLikeChange) {
          onLikeChange(previousLikeCount, previousIsLiked);
        }
        console.log("Server error. Are you online?", result);
        toast.error("Failed to update like");
        return;
      }

      const body = await result.json();

      // Ensure state is synced with the exact count from server response
      setLikeCount(body.likeCount);
      setIsLiked(body.isLikeUpdated);

      // Keep the my-likes cache in sync so other lists reflect the new state.
      if (!isBlog && activeUser?.id) {
        const likeCollection = isProduct ? "products" : "rapps";
        setCachedLike(likeCollection, activeUser.id, id, body.isLikeUpdated);
        setCachedLikeCount(likeCollection, id, body.likeCount);
      }

      if (onLikeChange && activeUser?.id) {
        onLikeChange(body.likeCount, body.isLikeUpdated);
      }

      if (onLikeClick) {
        onLikeClick(id);
      }
    } catch (error) {
      // Rollback state on network exception
      setIsLiked(previousIsLiked);
      setLikeCount(previousLikeCount);
      if (onLikeChange) {
        onLikeChange(previousLikeCount, previousIsLiked);
      }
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

  // Performance: the card's Link uses the default (viewport-only, shell-only)
  // prefetch, so clicking into a detail page pays its full data-fetch cost at
  // click time even after a long hover — but eagerly full-prefetching every
  // visible card (there can be dozens on one screen) would multiply uncached
  // per-user backend calls (rating/likes) across cards nobody clicks. Hover
  // *intent* (a brief dwell, not just entering the viewport) is a strong click
  // predictor with a much smaller blast radius: only upgrade to a full prefetch
  // for cards the user is actually considering. Once earned it stays on (not
  // reset on mouse-leave) so drifting off and clicking later still benefits.
  //
  // The imperative router.prefetch(href, {kind:'full'}) call below is the part
  // that actually does the work: next/link's own viewport-based AUTO prefetch
  // (which already fires for every in-viewport card) populates an internal
  // dedup cache keyed only on the URL, not the prefetch kind — so merely
  // flipping the Link's `prefetch` prop from undefined to `true` gets silently
  // deduped away in the common "hover then click without leaving" case and
  // never actually upgrades to a full/data prefetch. Calling router.prefetch
  // directly bypasses that dedup path. `kind:'full'` isn't part of Next's
  // public useRouter() type (only exported internally as the PrefetchKind
  // enum), so it's passed as a plain string with a narrow cast rather than
  // importing from Next's internal module path.
  const router = useRouter();
  const [hasPrefetchIntent, setHasPrefetchIntent] = useState(false);
  const hoverIntentTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => clearTimeout(hoverIntentTimerRef.current);
  }, []);

  // Handle mouse enter for hover effect
  const handleMouseEnter = () => {
    setIsHovered(true);
    // Respect the browser's Data Saver preference — a user who has explicitly
    // asked their device to minimize data usage should never have this extra
    // fetch happen on their behalf, even though it only fires on real hover
    // intent. The hover CSS effect above still runs either way; only the
    // network-touching prefetch is skipped. `connection` is a non-standard
    // Network Information API not yet in TS's DOM lib, hence the cast.
    const saveData = (navigator as any)?.connection?.saveData === true;
    if (saveData) return;
    hoverIntentTimerRef.current = setTimeout(() => {
      setHasPrefetchIntent(true);
      // "full" matches Next's internal PrefetchKind.FULL string value; cast
      // avoids importing the enum from Next's internal (non-public) module path.
      if (href) {
        router.prefetch(href, { kind: "full" } as any);
      }
    }, 150);
  };

  // Handle mouse leave for hover effect
  const handleMouseLeave = () => {
    setIsHovered(false);
    clearTimeout(hoverIntentTimerRef.current);
  };

  // Dynamic border color for featured cards
  const getFeaturedBorderClass = () => {
    if (!isFeatured) return "";
    // For products and AI apps, use amber-pink gradient border to match featured tag
    return "border-1 border-violet-500/60 hover:border-pink-500 shadow-lg";
  };

  // const videoUrl = "/Users/divyagupta/Documents/Rentprompt/rent-prompts-app/test.mp4"
  // Handle tooltip open change
  // const handleOpenChange = (open: boolean) => {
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

  const resolveCourseImageUrl = (course?: Course | null): string => {
    try {
      // Use thumbnail if available
      const thumbnail = (course as any)?.thumbnail;
      if (thumbnail) {
        if (typeof thumbnail === "string") return thumbnail;
        if (typeof thumbnail === "object" && thumbnail.url)
          return thumbnail.url as string;
      }
      if (typeof (course as any)?.image === "string")
        return (course as any).image as string;
    } catch {}
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Group%202-73c62c947720.webp`;
  };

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
                  {time && ` - ${!isNaN(Number(time)) ? `${time} mins` : time}`}
                </time>
              </section>
            )}
          </header>

          {plainDescription && (
            <section>
              <h3>Description</h3>
              <p>
                {plainDescription.charAt(0).toUpperCase() +
                  plainDescription.slice(1)}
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

          {normalizedTags.length > 0 && (
            <section>
              <h3>Tags</h3>
              <p>{normalizedTags.join(", ")}</p>
            </section>
          )}
        </article>
      </div>

      {/* card component */}
      <div
        ref={cardRef}
        className={cn(
          "group relative overflow-hidden rounded-md transition-all duration-200 cursor-pointer will-change-transform w-full max-w-full min-w-0",
          profilecard || productCard ? "" : "bg-card",
          // Default border for non-featured cards
          !isFeatured && "border-1 ",
          // Featured border styling that matches the featured tag colors
          getFeaturedBorderClass(),
          // Hover expansion effect - reduced scale to prevent overflow
          isHovered && !disableHoverLift
            ? "transform:translate -translate-y-[5px] z-10 shadow-2xl"
            : "",
          className,
        )}
        onClick={handleCardClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Link
          href={href}
          className="block"
          prefetch={hasPrefetchIntent ? true : undefined}
        >
          {/* Image Container - 75% of card height */}
          <Card
            key={id}
            className={cn(
              "grid border-1 !p-0 !m-0",
              fullHeightImage
                ? "h-full block"
                : "grid-rows-[auto_auto_1fr_auto]",
              isWorkshop && "min-h-[396px]",
              profilecard && "min-h-[396px]",
            )}
          >
            <div
              className={cn(
                "relative overflow-hidden",
                fullHeightImage
                  ? "h-full min-h-[396px] rounded-[inherit]"
                  : isAIApp
                    ? "aspect-square sm:aspect-auto sm:h-60"
                    : "h-48 sm:h-60",
              )}
            >
              <Tooltip>
                {!hideInfoIcon && (
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      className={cn(
                        "absolute top-2 right-2 z-50 inline-flex items-center justify-center rounded-full p-0 backdrop-blur-sm transition-all text-secondary bg-secondary-foreground hover:scale-105 duration-100 flex-shrink-0",
                        // isAiApp
                        "w-7 h-7 min-w-[24px] min-h-[24px] sm:w-7 sm:h-7",
                      )}
                    >
                      <span
                        className={cn(
                          "font-bold leading-none",
                          "text-[13px] sm:text-xs md:text-sm",
                        )}
                      >
                        i
                      </span>
                    </button>
                  </TooltipTrigger>
                )}
                <TooltipContent
                  side="top"
                  align="start"
                  className="max-w-[280px] sm:max-w-xs min-w-[250px] sm:min-w-60 px-3 sm:px-5 pt-3 sm:pt-5 pb-2 text-muted-foreground bg-background border-2 border-border"
                  sideOffset={10}
                >
                  <div className="max-h-96 overflow-y-auto no-scrollbar">
                    <div className="space-y-1 mb-4">
                      {name && (
                        <h3 className="text-lg text-secondary-foreground font-bold capitalize">
                          {name}
                        </h3>
                      )}
                      {creator?.user_name && (
                        <Link
                          href={`/users/${creator.user_name}`}
                          className="text-sm opacity-90"
                        >
                          @{creator.user_name}
                        </Link>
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

                    {/* {modelName && (
                        <div className="text-sm mb-1">
                          <span className="text-secondary-foreground">
                            Model:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {new Date(createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "2-digit",
                              year: "numeric",
                            })}
                            {time &&
                              ` - ${
                                !isNaN(Number(time)) ? `${time} mins` : time
                              }`}
                          </span>
                        </div>
                      )} */}

                    {modelType && (
                      <div className="text-sm">
                        <span className="text-secondary-foreground">
                          Output Type:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {modelType}
                        </span>
                      </div>
                    )}

                    {/* Merged content: Description and Tags */}
                    {plainDescription && (
                      <p className="text-sm text-muted-foreground mb-4 mt-2">
                        {plainDescription.charAt(0).toUpperCase() +
                          plainDescription.slice(1)}
                      </p>
                    )}

                    {normalizedTags.length > 0 && (
                      <div className="mt-2 text-sm">
                        <span className="text-secondary-foreground">
                          Tags:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {normalizedTags.join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
              {isVideoUrl(currentImage) ? (
                // next/image can't render a video file (.webm/.mp4 cover) — play it
                // like a GIF instead. muted + playsInline are required for autoplay.
                <video
                  src={currentImage}
                  muted
                  loop
                  playsInline
                  autoPlay
                  preload="metadata"
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover",
                    !fullHeightImage && "rounded-3xl",
                  )}
                />
              ) : imageFillMode === "blur" ? (
                <>
                  {/* Blurred Background — fills the tile edge-to-edge behind the real image */}
                  <Image
                    src={currentImage || "./placeholder.svg"}
                    alt={name}
                    fill
                    className="object-cover blur-xl scale-110 opacity-60"
                    sizes={imageSizes}
                  />
                  {/* Main Image — products: shown whole (no crop) on top of the
                      blurred backdrop. Every other content type (workshops, AI
                      apps, models, blogs, ...) keeps its original behavior
                      untouched, scoped via the same isProduct signal this file
                      already uses elsewhere (e.g. like-collection routing). */}
                  <Image
                    src={currentImage || "./placeholder.svg"}
                    alt={name}
                    fill
                    className={cn(
                      "z-10",
                      isProduct ? "object-contain" : "object-fill",
                    )}
                    sizes={imageSizes}
                  />
                </>
              ) : (
                <Image
                  src={currentImage || "./placeholder.svg"}
                  alt={name}
                  fill
                  className={cn(
                    // Products: crop-to-fill (no stretch). Everything else:
                    // unchanged from its original stretch-to-fill behavior —
                    // this fix is scoped to products only.
                    isProduct ? "object-cover" : "object-fill",
                    !fullHeightImage && "rounded-3xl",
                  )}
                  sizes={imageSizes}
                />
              )}
              {/* Rating and Likes Badge - Show together when both exist, or individually. Hidden for products. */}
              {rating && rating > 0 && !isProd ? (
                <Badge
                  data-nprogress-disable
                  className={cn(
                    "absolute bottom-1 right-2 flex items-center gap-0.5 font-medium",
                    isAiApp
                      ? "text-[12px] px-1 py-0 leading-[0.35] sm:text-sm sm:px-2 sm:py-0.5 sm:leading-normal"
                      : "px-2 text-sm",
                  )}
                  variant="secondary"
                >
                  <Star
                    className={cn(
                      "fill-yellow-400 text-yellow-400",
                      isAiApp ? "w-2.5 h-2.5 sm:w-3 sm:h-3" : "w-3 h-3",
                    )}
                  />
                  <span className="font-medium text-white text-xs">
                    {rating.toFixed(1)}
                  </span>
                </Badge>
              ) : (
                /* Show likes button alone when no rating but likes > 0, or always for blogs */
                isBlog && (
                  <button
                    data-nprogress-disable
                    onClick={handleLike}
                    disabled={loading}
                    className={cn(
                      "absolute bottom-1 right-2 z-10 flex items-center rounded-full text-xs font-semibold transition-all duration-200",
                      "backdrop-blur-sm hover:bg-black/80 bg-black/60 border border-white/10 shadow-sm",
                      isLiked ? "text-red-500" : "text-white",
                      loading && "opacity-50 cursor-not-allowed",
                      likeCount === 0 ? "p-1.5 gap-0" : "gap-1.5 px-2.5 py-1",
                    )}
                  >
                    <Heart
                      className={cn(
                        "w-3.5 h-3.5 transition-all duration-200",
                        isLiked && "fill-red-500 text-red-500",
                      )}
                    />
                    {likeCount > 0 && (
                      <span className="font-medium text-white text-xs tabular-nums">
                        {likeCount}
                      </span>
                    )}
                  </button>
                )
              )}

              {/* Hover Overlay for Date and Stats */}
              {showDateOnHover && isHovered && (
                <div
                  className={cn(
                    "absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-all z-20 p-4",
                    "rounded-[inherit]",
                  )}
                >
                  <div className="flex flex-col gap-2 animate-in slide-in-from-bottom-2 duration-200">
                    {/* Stats Row */}
                    <div className="flex items-center gap-3">
                      {/* Votes */}
                      <div className="flex items-center gap-1.5 text-white/90">
                        <span className="text-sm font-bold">
                          {votes} Vote{votes <= 1 ? "" : "s"}
                        </span>
                      </div>

                      {/* Remixes/Likes */}
                      <div className="flex items-center gap-1.5 text-white/90">
                        <span className="text-sm font-bold">
                          {likeCount} Remix{likeCount <= 1 ? "" : "es"}
                        </span>
                      </div>
                    </div>

                    {/* Date */}
                    {createdAt && (
                      <div className="text-xs font-medium text-white/70">
                        {new Date(createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "2-digit",
                          year: "numeric",
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {!fullHeightImage && (
              <>
                {/* Featured corner ribbon — flush to the top-left corner, with shine */}
                {showFeaturedBadge && isFeatured && (
                  <div className="absolute top-0 left-0 z-20 overflow-hidden rounded-tl-3xl rounded-br-2xl bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] px-3.5 py-1.5 pl-4 text-xs md:text-sm font-extrabold tracking-wide text-white shadow-lg">
                    FEATURED
                    <span className="absolute inset-0 h-full w-full translate-x-full bg-gradient-to-r from-transparent to-white opacity-70 animate-slide-glow" />
                  </div>
                )}
                {/* Category badge — sits below the ribbon on featured cards */}
                <Badge
                  className={`absolute z-10 flex items-center gap-1 px-4 text-sm font-medium shadow-sm ${
                    showFeaturedBadge && isFeatured
                      ? "top-11 left-2"
                      : productCard || profilecard
                        ? "top-2 left-2"
                        : "top-4 left-4 sm:top-2 sm:left-2"
                  }`}
                  variant="secondary"
                >
                  {modelType || categoryLabel || "General"}
                </Badge>
                <CardContent
                  className={` ${productCard ? "my-1 sm:my-4" : "mt-4"}`}
                >
                  {modelName && showCostInfo && (
                    <Badge
                      className="px-4 mb-4 text-sm font-medium shadow-sm"
                      variant="outline"
                    >
                      {modelName}
                    </Badge>
                  )}
                  {organization && showCostInfo && (
                    <Badge
                      className="px-4 mb-4 text-sm font-medium shadow-sm"
                      variant="outline"
                    >
                      {organization}
                    </Badge>
                  )}
                  <h3
                    className={`font-bold text-sm sm:text-base text-foreground overflow-hidden ${
                      isBlog ? "line-clamp-2" : "line-clamp-1"
                    } capitalize`}
                  >
                    {name}
                  </h3>
                </CardContent>
                <CardFooter
                  className={cn(
                    "flex justify-between gap-2",
                    productCard && "pb-0 sm:pb-4",
                    footerClass,
                  )}
                >
                  {showCostInfo ? (
                    <>
                      <Badge
                        className={cn(
                          "py-1.5 border-1 text-sm font-medium shadow-sm whitespace-nowrap",
                          compactPriceBadge ? "p-2" : "px-4",
                        )}
                        variant="secondary"
                      >
                        {finalPrice === 0 ? (
                          <span className="text-green-200 mr-1">Free</span>
                        ) : isWorkshop || rupee ? (
                          // items-baseline (not items-center): the struck-through
                          // original is text-xs against a text-sm main price, so
                          // centring the two boxes left it sitting high. A shared
                          // baseline lines both figures up.
                          <span className="inline-flex items-baseline gap-1 rounded text-sm font-bold text-white">
                            <span>₹{finalPrice}</span>
                            {resolvedDiscountedPrice > 0 &&
                              resolvedDiscountedPrice < resolvedPrice && (
                                <span className="line-through text-muted-foreground font-normal ml-1 text-xs opacity-70">
                                  ₹{resolvedPrice}
                                </span>
                              )}
                          </span>
                        ) : isGuest && guestCurrency ? (
                          <span className="inline-flex justify-center items-baseline gap-1.5 rounded text-sm font-bold text-white">
                            <span>
                              {formatGuestPrice(finalPrice, guestCurrency)}
                            </span>
                            {resolvedDiscountedPrice > 0 &&
                              resolvedDiscountedPrice < resolvedPrice && (
                                <span className="line-through text-muted-foreground font-normal text-xs opacity-70">
                                  {formatGuestPrice(
                                    resolvedPrice,
                                    guestCurrency,
                                  )}
                                </span>
                              )}
                          </span>
                        ) : (
                          <span className="inline-flex justify-center items-center gap-1.5 rounded text-sm font-bold text-white">
                            <span className="inline-flex items-center gap-1">
                              <span>
                                {finalPrice % 1 !== 0 &&
                                finalPrice.toString().split(".")[1]?.length > 5
                                  ? finalPrice.toFixed(5)
                                  : finalPrice}
                              </span>
                              <Image
                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                alt="Coin"
                                width={14}
                                height={14}
                              />
                            </span>
                            {resolvedDiscountedPrice > 0 &&
                              resolvedDiscountedPrice < resolvedPrice && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="line-through text-muted-foreground font-normal text-xs opacity-70">
                                    {resolvedPrice}
                                  </span>
                                  <Image
                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                    alt="Coin"
                                    width={12}
                                    height={12}
                                    className="opacity-50"
                                  />
                                </span>
                              )}
                          </span>
                        )}
                      </Badge>
                    </>
                  ) : (
                    (modelName || organization) && (
                      <Badge
                        className="px-4 py-1.5 border-1 text-sm font-medium shadow-sm capitalize"
                        variant="secondary"
                      >
                        {modelName || organization}
                      </Badge>
                    )
                  )}

                  {showDateInFooter && createdAt && (
                    <Badge
                      variant="secondary"
                      className="px-4 py-1.5 text-sm font-medium shadow-sm"
                    >
                      {new Date(createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "2-digit",
                        year: "numeric",
                      })}
                    </Badge>
                  )}

                  {!hideActionButton &&
                    (buybtn ? (
                      <>
                        {productUserId && productUserId === activeUser?.id ? (
                          <Badge
                            className="px-2 py-1 text-sm font-medium shadow-sm rounded-[var(--radius)] bg-primary text-primary-foreground hover:bg-primary/90"
                            variant="default"
                          >
                            <span className="text-ring mr-1">
                              <Eye size={16} />
                            </span>
                            <span className="relative z-10 flex items-center gap-2">
                              View
                            </span>
                            {/* <span className="pointer-events-none absolute inset-0 rounded-[var(--radius)] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" /> */}
                          </Badge>
                        ) : (
                          <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                            <Badge
                              className="px-2 py-1 text-sm font-semibold whitespace-nowrap shadow-sm rounded-[var(--radius)] bg-primary text-primary-foreground hover:bg-primary/90"
                              variant="default"
                            >
                              <span className="text-ring mr-1">
                                <Compass size={16} />
                              </span>
                              <span className="relative z-10 flex items-center gap-2">
                                Buy Now
                              </span>
                              {/* <span className="pointer-events-none absolute inset-0 rounded-[var(--radius)] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" /> */}
                            </Badge>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <Badge
                          className="px-4 py-1.5 text-sm font-medium shadow-sm"
                          variant="default"
                        >
                          <span className="text-ring mr-1">✦</span>{" "}
                          {customButtonText || "Try"}
                        </Badge>
                      </>
                    ))}
                </CardFooter>
              </>
            )}
          </Card>
        </Link>
      </div>
    </TooltipProvider>
  );
};

// Export the GlobalCard component
export { GlobalCard };
export default GlobalCard;
