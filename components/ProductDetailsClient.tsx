"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  Star,
  ArrowLeft,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { calculateRating, safeExternalUrl } from "@/lib/utils";

import StickyHeader from "./StickyHeader";
import { Product, User } from "@/server/payload-types";

import ScrollAnimations from "./ScrollAnimations";
import FaqAccordion from "./FaqAccordion";
import { productFaqs } from "@/lib/faq";
import { getRelativeTime } from "@/lib/getRelativeTime";
import { CheckCircleIcon } from "@heroicons/react/outline";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";

import dynamic from "next/dynamic";
import ImageSlider from "@/components/ImageSlider";
import DescriptionToggle from "./DescriptionToggle";
import ProductLikeButton from "@/components/ProductLikeButton";
import StarRating from "@/components/RatingStar";
import BuyNowProductWrapper from "@/components/BuyNowProductWrapper";
import { useTrackView } from "@/app/hooks/use-track-view";
import { metaViewContent } from "@/lib/analytics";
import { useGuestCountry } from "@/app/hooks/use-guest-country";
import { BackButton } from "./ui/helper/backbutton";
import {
  formatGuestPrice,
  guestCurrencyForCountry,
} from "@/lib/utils/guestCurrency";
// Below-the-fold / interaction-triggered — no first-paint benefit from SSR, stay client-only.
const ProductShareButton = dynamic(() => import("./ProductShareButton"), {
  ssr: false,
});

const ProductCommentsSection = dynamic(
  () => import("./ProductCommentsSection"),
  { ssr: false },
);
interface ProductDetailsClientProps {
  product: Product;
  user: User | null;
  validUrls: string[];
  label: string;
  likes: number;
  isInitiallyLiked: boolean;
  userName: string;
  userImage: string;
  createdAt: string;
  initialUserRating?: number;
  guestCountry?: string | null;
}

const ProductDetailsClient = ({
  product,
  user,
  validUrls,
  label,
  likes,
  isInitiallyLiked,
  userName,
  userImage,
  createdAt,
  initialUserRating = 0,
  guestCountry,
}: ProductDetailsClientProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isFullImageOpen, setIsFullImageOpen] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);
  const [isLiked, setIsLiked] = useState(isInitiallyLiked);
  const [ratingInfo, setRatingInfo] = useState(() => calculateRating(product));

  // Free-text field: normalise to http(s) or drop it (blocks `javascript:`).
  const affiliatedUrl = safeExternalUrl((product as any)?.affiliated_with);

  // Guest price localization (display-only): logged-out visitors see the price
  // in INR (India) or USD (elsewhere); logged-in users keep the Joule price.
  const isGuest = !user;
  const visitorCountry = useGuestCountry(isGuest, guestCountry);
  const guestCurrency = guestCurrencyForCountry(visitorCountry);

  const refreshRating = useCallback(async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/productbyslug/${product.slug}?t=${Date.now()}`,
      );
      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          setRatingInfo(calculateRating(json.data));
        }
      }
    } catch (err) {
      console.error("Error refreshing rating:", err);
    }
  }, [product.slug]);
  const ownerId =
    typeof product?.user === "object" && product?.user ? product.user.id : null;
  const isOwner = ownerId && user?.id ? ownerId === user.id : false;
  const productAny = product as unknown as Record<string, unknown>;

  useEffect(() => {
    if (!isFullImageOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setSelectedImageIndex((prev) =>
          prev === 0 ? validUrls.length - 1 : prev - 1,
        );
      } else if (e.key === "ArrowRight") {
        setSelectedImageIndex((prev) =>
          prev === validUrls.length - 1 ? 0 : prev + 1,
        );
      } else if (e.key === "Escape") {
        setIsFullImageOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullImageOpen, validUrls.length]);

  // Analytics: Track Views (Safe, Deduplicated)
  useTrackView({
    targetId: product.id,
    type: "products",
    enabled: !isOwner, // Don't track owner's own views
  });

  useEffect(() => {
    if (!product.id) return;
    metaViewContent({
      contentIds: [String(product.id)],
      contentName: product.name ?? undefined,
      value: Number(product.price) || 0,
      currency: "INR",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const normalizeCategoryValue = (value: unknown): string | null => {
    if (!value) return null;

    if (typeof value === "string") {
      const cleaned = value.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
      return cleaned.length ? cleaned : null;
    }

    if (typeof value === "object" && value !== null) {
      const candidate = value as Record<string, unknown>;
      const keys = ["label", "name", "title", "value", "slug"] as const;
      for (const key of keys) {
        const raw = candidate[key];
        if (typeof raw === "string" && raw.trim().length) {
          return raw.replace(/[-_]/g, " ").trim();
        }
      }
    }

    return null;
  };

  const gatherCategoryLabels = (candidate: unknown): string[] => {
    if (Array.isArray(candidate)) {
      return candidate
        .map((item) => normalizeCategoryValue(item))
        .filter((item): item is string => Boolean(item));
    }

    const single = normalizeCategoryValue(candidate);
    return single ? [single] : [];
  };

  const categoryLabels = Array.from(
    new Set(
      [
        productAny?.category,
        productAny?.categories,
        product.productCategory,
        product.listingCategory,
        label,
      ]
        .flatMap((candidate) => gatherCategoryLabels(candidate))
        .filter((item): item is string => Boolean(item)),
    ),
  );
  const categoryDisplay = categoryLabels.length
    ? categoryLabels.join(", ")
    : "Unknown";
  const primaryCategory = categoryLabels[0] ?? "General";
  const handleLikeChange = useCallback(
    (nextLikes: number, likeStatus: boolean) => {
      setLikeCount(nextLikes);
      setIsLiked(likeStatus);
    },
    [],
  );

  return (
    <>
      {isFullImageOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setIsFullImageOpen(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFullImageOpen(false);
            }}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors z-[110]"
            aria-label="Close full image"
          >
            <X className="w-6 h-6" />
          </button>

          {validUrls.length > 1 && (
            <button
              className="absolute z-[110] left-4 lg:left-8 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImageIndex((prev) =>
                  prev === 0 ? validUrls.length - 1 : prev - 1,
                );
              }}
              aria-label="Previous image"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <div
            className="relative w-full h-full max-w-6xl max-h-[85vh] flex items-center justify-center p-4 lg:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={validUrls[selectedImageIndex]}
              className="object-contain"
              fill
              sizes="100vw"
              alt="Full image"
            />
          </div>

          {validUrls.length > 1 && (
            <button
              className="absolute z-[110] right-4 lg:right-8 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImageIndex((prev) =>
                  prev === validUrls.length - 1 ? 0 : prev + 1,
                );
              }}
              aria-label="Next image"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
        </div>
      )}

      {/* Sticky Header */}
      <StickyHeader
        productName={product?.name}
        productPrice={product?.price ?? 0}
        productUrl={`${process.env.NEXT_PUBLIC_SERVER_URL}/product/${product?.slug}`}
        productId={product.id}
        userId={user?.id ?? null}
        initialLikes={likeCount}
        isInitiallyLiked={isLiked}
        onLikeChange={handleLikeChange}
        productImage={validUrls[0]}
        product={product}
        user={user}
        guestCurrency={guestCurrency}
      />
      <div className="flex flex-col pt-16 sm:pt-20 md:pt-24 mx-auto max-w-7xl overflow-hidden">
        <div className="min-h-screen bg-background">
          {/* Hero Section */}

          <div className="bg-card border-b border-border w-full">
            <div className="mx-auto max-w-7xl px-3 sm:px-4 pt-3 sm:pt-5 pb-4 sm:pb-10">
              {/* Combined Hero Section: image + product info inside a single wrapper */}
              <div className="flex flex-col lg:flex-row items-start gap-3 sm:gap-8 px-0 sm:px-4">
                <div className="w-full lg:w-1/2">
                  <div className="mb-2 sm:mb-3 flex justify-start">
                    <BackButton
                      label="Back to Marketplace"
                      fallbackUrl="/marketplace?displayProducts=true"
                      className="py-0 sm:py-1"
                    />
                  </div>
                  <div className="bg-transparent rounded-lg overflow-hidden">
                    <div className="w-full max-w-full mx-auto aspect-square sm:max-w-[380px] sm:max-h-[380px] md:max-w-[440px] md:max-h-[440px] rounded-lg overflow-hidden bg-transparent">
                      <ImageSlider
                        urls={validUrls}
                        selectedIndex={selectedImageIndex}
                        showBlurBackground={false}
                        onImageClick={(index) => {
                          setSelectedImageIndex(index);
                        }}
                      />
                    </div>
                  </div>

                  {validUrls.length > 1 && (
                    <div className="flex flex-wrap gap-3 justify-start items-center mt-2">
                      {validUrls.slice(0, 5).map((url, i) => (
                        <div
                          key={i}
                          // type="button"
                          onClick={() => setSelectedImageIndex(i)}
                          className={`w-16 h-16 shrink-0 bg-accent rounded overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 ${
                            selectedImageIndex === i
                              ? "ring-2 ring-primary/20"
                              : ""
                          }`}
                        >
                          <Image
                            src={url}
                            width={64}
                            height={64}
                            alt={`Product image ${i + 1}`}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:w-1/2 w-full space-y-3 sm:space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-2 text-[hsl(var(--card-foreground))]">
                        {capitalizeFirstLetter(product?.name)}
                      </h2>
                      <div className="mt-1 flex flex-col items-start gap-3 sm:mt-0 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:gap-y-2">
                        <div className="flex flex-row flex-wrap items-center gap-x-3 gap-y-1.5 sm:gap-4 min-w-0">
                          <div className="flex items-center gap-2">
                            <div className="rounded-full w-8 h-8 overflow-hidden">
                              <Image
                                src={userImage ?? "/png/avatar/2.png"}
                                alt="owner"
                                width={32}
                                height={32}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <Link
                              href={`/users/${userName}`}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                              {userName ? userName : "Anonymous"}
                            </Link>
                          </div>
                          <div className="flex items-center gap-1 text-green-500">
                            <CheckCircleIcon className="h-5 w-5" />
                            <span className="text-sm">Verified</span>
                          </div>
                          {ratingInfo.rating && ratingInfo.rating > 0 && (
                            <div className="flex items-center gap-1 text-sm text-white">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="font-semibold">
                                {ratingInfo.rating.toFixed(1)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div
                          className="hidden md:block px-3 py-1 bg-accent text-accent-foreground rounded-full text-xs sm:text-sm font-medium w-fit max-w-full sm:max-w-[260px] leading-tight shrink-0 text-center truncate"
                          title={primaryCategory}
                        >
                          {primaryCategory}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 sm:space-y-4 my-0">
                    {/* Price + Like/Share row */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {typeof product?.discountedPrice === "number" &&
                        product.discountedPrice >= 0 &&
                        product.discountedPrice < (product.price || 0) ? (
                          <div className="flex items-end gap-3">
                            <div className="flex items-center gap-1.5">
                              <span className="text-4xl font-bold text-white leading-none">
                                {product.discountedPrice === 0
                                  ? "FREE"
                                  : isGuest
                                    ? formatGuestPrice(
                                        product.discountedPrice,
                                        guestCurrency,
                                      )
                                    : `${product.discountedPrice}`}
                              </span>
                              {product.discountedPrice > 0 && !isGuest && (
                                <Image
                                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                  alt="Coin"
                                  width={30}
                                  height={30}
                                />
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xl text-muted-foreground font-normal line-through opacity-70 leading-none mb-1">
                                {isGuest
                                  ? formatGuestPrice(
                                      product.price,
                                      guestCurrency,
                                    )
                                  : product.price}
                              </span>
                              {!isGuest && (
                                <Image
                                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                  alt="Coin"
                                  width={20}
                                  height={20}
                                  className="opacity-50 mb-1"
                                />
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="text-4xl font-bold text-white leading-none">
                              {Number(product?.price ?? 0) === 0
                                ? "FREE"
                                : isGuest
                                  ? formatGuestPrice(
                                      product.price,
                                      guestCurrency,
                                    )
                                  : `${product.price}`}
                            </span>
                            {Number(product?.price ?? 0) > 0 && !isGuest && (
                              <Image
                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                alt="Coin"
                                width={32}
                                height={32}
                              />
                            )}
                          </div>
                        )}
                        {/* Desktop: inline Buy Now next to price (unchanged) */}
                        <div className="hidden sm:block max-w-xs ml-2">
                          <BuyNowProductWrapper
                            product={product}
                            user={user}
                            size="sm"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <ProductLikeButton
                          productId={product.id}
                          initialLikes={likeCount}
                          isInitiallyLiked={isLiked}
                          userId={user?.id ?? null}
                          onLikeChange={handleLikeChange}
                        />
                        <ProductShareButton
                          productName={product?.name}
                          productUrl={`${process.env.NEXT_PUBLIC_SERVER_URL}/product/${product?.slug}`}
                          productImage={validUrls[0]}
                        />
                        {/* <ProductWishlistButton productId={product.id} userId={user?.id ?? null} /> */}
                      </div>
                    </div>

                    {/* Mobile only: prominent full-width Buy Now, easy to tap */}
                    <div className="sm:hidden">
                      <BuyNowProductWrapper
                        product={product}
                        user={user}
                        size="xl"
                      />
                    </div>
                  </div>

                  {/* Signup credits text - below price and button */}
                  {!user && (
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-green-500 font-semibold">
                        Free
                      </span>
                      <span className="text-base text-white font-bold animate-pulse">
                        10
                      </span>
                      <Image
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="Joules"
                        width={18}
                        height={18}
                        className="animate-bounce"
                      />
                      <span className="text-sm text-green-500 font-semibold">
                        with Signup
                      </span>
                    </div>
                  )}

                  {/* Star Rating - inline in hero like AI App */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <StarRating
                        user={user}
                        productId={product?.id}
                        initialRating={initialUserRating}
                        onRatingSubmit={refreshRating}
                      />
                      <span className="text-sm text-muted-foreground">
                        {user ? "Rate this product" : "Login to rate"}
                      </span>
                    </div>
                  </div>

                  {/* <div className="hidden sm:flex flex items-center justify-between">
                    
                      {!isOwner && (
                        <div className="hidden sm:block pt-2 max-w-xs">
                          <BuyNowProductWrapper
                            product={product}
                            user={user}
                            size="md"
                          />
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <ProductLikeButton
                          productId={product.id}
                          initialLikes={likeCount}
                          isInitiallyLiked={isLiked}
                          userId={user?.id ?? null}
                          onLikeChange={handleLikeChange}
                        />
                        <ProductShareButton
                          productName={product?.name}
                          productUrl={`${process.env.NEXT_PUBLIC_SITE_URL}/product/${product?.slug}`}
                          productImage={validUrls[0]}
                        />
                      </div>
                    </div> */}

                  <div className="space-y-2 rounded-xl border border-border/60 bg-background/40 p-3 sm:border-0 sm:bg-transparent sm:p-0">
                    <h3 className="font-semibold text-foreground text-lg sm:text-xl">
                      What&apos;s included:
                    </h3>
                    <ul className="space-y-2 text-muted-foreground">
                      {Array.isArray(productAny?.whatsInside) &&
                      productAny.whatsInside.some((i: any) => i?.item) ? (
                        (
                          productAny.whatsInside as {
                            item?: string;
                            id?: string;
                          }[]
                        )
                          .filter((i) => i?.item)
                          .map((entry, idx) => (
                            <li
                              key={entry.id ?? idx}
                              className="flex items-center gap-2"
                            >
                              <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                              <span>{entry.item}</span>
                            </li>
                          ))
                      ) : (
                        <>
                          <li className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span>Full access to all features</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span>Lifetime updates</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span>24/7 support</span>
                          </li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-7xl mx-auto px-4 py-5 sm:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-3 sm:px-0">
              {/* Left Column - Main Content */}
              <div className="lg:col-span-2 space-y-8 order-2 lg:order-1">
                {/* Description */}
                <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow">
                  <h2 className="text-xl font-semibold text-foreground mb-4">
                    Description
                  </h2>
                  <div className="prose prose-invert max-w-none">
                    <DescriptionToggle description={product?.description} />
                  </div>
                </div>

                {/* Comments Section */}
                <ScrollAnimations animation="slideUp" delay={450}>
                  <div className="w-full max-w-full overflow-hidden">
                    <ProductCommentsSection
                      productId={product?.id}
                      user={user}
                    />
                  </div>
                </ScrollAnimations>

                {/* FAQ — static, same questions for every (non-e-book) product (lib/faq.ts) */}
                <FaqAccordion faqs={productFaqs(product?.name)} />

              </div>

              {/* Right Column - Sidebar */}
              <div className="order-1 lg:order-2 space-y-0 sm:space-y-6">
                {/* Purchase Card */}
                <div className="hidden lg:block bg-card rounded-lg border border-border p-6 sticky top-6 shadow-lg hover:shadow-xl transition-shadow">
                  <div className="text-center space-y-4">
                    <div className="text-2xl sm:text-3xl font-bold text-white">
                      {typeof product?.discountedPrice === "number" &&
                      product.discountedPrice >= 0 &&
                      product.discountedPrice < (product.price || 0) ? (
                        <div className="flex items-center justify-center gap-3">
                          {product.discountedPrice === 0 ? (
                            <div>FREE</div>
                          ) : (
                            <div className="flex items-center justify-center gap-1">
                              <span>
                                {isGuest
                                  ? formatGuestPrice(
                                      product.discountedPrice,
                                      guestCurrency,
                                    )
                                  : product.discountedPrice}
                              </span>
                              {!isGuest && (
                                <Image
                                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                  alt="Coin"
                                  width={25}
                                  height={25}
                                />
                              )}
                            </div>
                          )}
                          <div className="flex items-center justify-center gap-1">
                            <span className="text-lg text-muted-foreground font-normal line-through opacity-70">
                              {isGuest
                                ? formatGuestPrice(product.price, guestCurrency)
                                : product.price}
                            </span>
                            {!isGuest && (
                              <Image
                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                alt="Coin"
                                width={18}
                                height={18}
                                className="opacity-50"
                              />
                            )}
                          </div>
                        </div>
                      ) : product?.price === 0 ? (
                        <div>FREE</div>
                      ) : isGuest ? (
                        <div>
                          {formatGuestPrice(product.price, guestCurrency)}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1">
                          <span>{product.price}</span>
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={25}
                            height={25}
                          />
                        </div>
                      )}
                      <BuyNowProductWrapper
                        product={product}
                        user={user}
                        size="fit"
                      />
                    </div>

                    <div className="text-sm text-start text-muted-foreground space-y-1">
                      <p className="flex gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Instant access after purchase
                      </p>
                      {/* Must match /refundpolicy: support, not a refund promise. */}
                      <p className="flex gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Support for purchase issues
                      </p>
                      <p className="flex gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Lifetime updates included
                      </p>
                    </div>
                  </div>
                </div>
                {/* Product Info */}
                <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow">
                  {/* Stays h3: globals.css resizes h2 on mobile. Outline is valid. */}
                  <h3 className="text-xl font-semibold text-foreground">
                    Product Details
                  </h3>
                  <dl className="mt-4 space-y-3 text-sm text-muted-foreground">
                    {userName && (
                      <div className="flex justify-between">
                        <dt>Creator:</dt>
                        <dd className="ml-1">
                          <Link
                            href={`/users/${userName}`}
                            className="text-primary hover:underline font-medium"
                          >
                            @{userName}
                          </Link>
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt>Category:</dt>
                      <dd className="text-foreground font-medium uppercase ml-1">
                        {categoryDisplay}
                      </dd>
                    </div>
                    {productAny?.bundleType && (
                      <div className="flex justify-between">
                        <dt>Bundle Type:</dt>
                        <dd className="text-foreground font-medium uppercase ml-1">
                          {String(productAny.bundleType)}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Created:</span>
                      {/* Server/client render instants differ slightly, so a boundary-adjacent time string can legitimately mismatch — harmless. */}
                      <span
                        className="text-foreground"
                        suppressHydrationWarning
                      >
                        {getRelativeTime(createdAt)}
                      </span>
                    </div>
                    {affiliatedUrl && (
                      <div className="flex justify-between">
                        <dt className="font-medium text-foreground">
                          Affiliated:
                        </dt>
                        <dd>
                          <Link
                            href={affiliatedUrl}
                            className="text-primary hover:underline"
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                          >
                            View
                          </Link>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
                {/* <ScrollAnimations animation="slideLeft" delay={200}>
                  <div className="mx-4 rounded-xl border-2 border-border bg-card/80 p-4 sm:p-6 shadow-lg space-y-4 md:mx-0 md:border md:border-border/60">
                    <div className="flex items-start gap-3">
                      <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-border md:border md:border-border/60">
                        <img
                          src="/images/static-creator.jpg"
                          alt="John Doe avatar"
                          width={56}
                          height={56}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-lg font-semibold text-foreground leading-tight">
                          John Doe
                        </h3>
                        <a
                          href="/creators/john-doe"
                          className="text-sm text-primary transition-colors hover:text-primary/80"
                        >
                          View creator profile
                        </a>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                      <p>
                        John Doe is a passionate AI developer who builds
                        creative and practical tools for the modern web.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                        Other AI apps by John Doe
                      </h4>

                      <ul className="space-y-2">
                        <li>
                          <a
                            href="/ai-apps/smart-writer"
                            className="flex items-center rounded-lg border-2 border-border bg-background/40 px-3 py-2 text-muted-foreground transition hover:border-primary/60 hover:text-foreground md:border md:border-border/40"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-md border border-border/80 bg-background/40">
                                <img
                                  src="/images/smart-writer-thumb.webp"
                                  alt="Smart Writer thumbnail"
                                  className="object-cover h-full w-full"
                                />
                              </div>
                              <span className="truncate text-sm">
                                Smart Writer
                              </span>
                            </div>
                          </a>
                        </li>

                        <li>
                          <a
                            href="/ai-apps/image-genius"
                            className="flex items-center rounded-lg border-2 border-border bg-background/40 px-3 py-2 text-muted-foreground transition hover:border-primary/60 hover:text-foreground md:border md:border-border/40"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-md border border-border/80 bg-background/40">
                                <img
                                  src="/images/image-genius-thumb.webp"
                                  alt="Image Genius thumbnail"
                                  className="object-cover h-full w-full"
                                />
                              </div>
                              <span className="truncate text-sm">
                                Image Genius
                              </span>
                            </div>
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </ScrollAnimations> */}

                {/* <ScrollAnimations animation="slideLeft" delay={300}>
                  <div className="mx-4 rounded-xl border-2 border-border bg-card/80 p-4 sm:p-6 shadow-lg space-y-4 md:mx-0 md:border md:border-border/60">
                    <div className="flex items-start gap-3">
                      <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-border md:border md:border-border/60">
                        <Image
                          src={creatorImageUrl}
                          alt={`${creatorDisplayName} avatar`}
                          width={56}
                          height={56}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-semibold text-foreground leading-tight">
                          {creatorDisplayName}
                        </h3>
                        {creatorProfilePath && (
                          <Link
                            prefetch={true}
                            href={creatorProfilePath}
                            className="text-sm text-primary transition-colors hover:text-primary/80"
                          >
                            View creator profile
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                      {creatorBioDescription &&
                      creatorBioDescription.trim().length > 0 ? (
                        <p>{creatorBioDescription}</p>
                      ) : (
                        <p>
                          This creator hasn’t shared additional details yet.
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                        Other AI apps by {creatorDisplayName}
                      </h4>
                      {creatorApps.length > 0 ? (
                        <ul className="space-y-2">
                          {creatorApps.map((app) => {
                            const thumbnailSrc =
                              app.thumbnail ??
                              `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;

                            const content = (
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-md border border-border/80 bg-background/40">
                                  <Image
                                    src={thumbnailSrc}
                                    alt={`${app.name} thumbnail`}
                                    fill
                                    sizes="36px"
                                    className="object-cover"
                                  />
                                </div>
                                <span className="truncate text-sm">
                                  {app.name}
                                </span>
                              </div>
                            );

                            return (
                              <li key={app.id}>
                                {app.slug ? (
                                  <Link
                                    prefetch={true}
                                    href={`/ai-apps/${app.slug}`}
                                    className="flex items-center rounded-lg border-2 border-border bg-background/40 px-3 py-2 text-muted-foreground transition hover:border-primary/60 hover:text-foreground md:border md:border-border/40"
                                  >
                                    {content}
                                  </Link>
                                ) : (
                                  <div className="flex items-center rounded-lg border-2 border-border bg-background/40 px-3 py-2 text-muted-foreground md:border md:border-border/40">
                                    {content}
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          No other apps published yet.
                        </p>
                      )}
                    </div>
                  </div>
                </ScrollAnimations> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetailsClient;
