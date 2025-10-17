"use client";

import { useCallback, useState } from "react";
import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import ProductLikeButton from "./ProductLikeButton";
import ProductShareButton from "./ProductShareButton";
import ProductWishlistButton from "./ProductWishlistButton";
import ProductTotalRating from "./ProductTotalRating";
import ProductCommentsSection from "./ProductCommentsSection";
import FAQSection from "./FAQSection";
import StickyHeader from "./StickyHeader";
import { Product, User } from "@/server/payload-types";
import BuyNowProductWrapper from "./BuyNowProductWrapper";
import DescriptionToggle from "./DescriptionToggle";
import StarRating from "./RatingStar";
import ImageSlider from "./ImageSlider";
import ScrollAnimations from "./ScrollAnimations";
import { getRelativeTime } from "@/lib/getRelativeTime";
import { CheckCircleIcon } from "@heroicons/react/outline";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import { BackButton } from "./ui/helper/backbutton";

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
}: ProductDetailsClientProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [likeCount, setLikeCount] = useState(likes);
  const [isLiked, setIsLiked] = useState(isInitiallyLiked);

  const ownerId =
    typeof product?.user === "object" && product?.user ? product.user.id : null;
  const isOwner = ownerId && user?.id ? ownerId === user.id : false;
  const productAny = product as unknown as Record<string, unknown>;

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
        product.product_type,
        label,
      ]
        .flatMap((candidate) => gatherCategoryLabels(candidate))
        .filter((item): item is string => Boolean(item))
    )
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
    []
  );

  return (
    <>
      {/* Sticky Header */}
      <StickyHeader
        productName={product?.name}
        productPrice={product?.price ?? 0}
        productUrl={`${process.env.NEXT_PUBLIC_SITE_URL}/product/${product?.slug}`}
        productId={product.id}
        userId={user?.id ?? null}
        initialLikes={likeCount}
        isInitiallyLiked={isLiked}
        onLikeChange={handleLikeChange}
        productImage={validUrls[0]}
        product={product}
        user={user}
      />
      <div className="flex flex-col pt-20 mx-auto max-w-7xl md:pt-24 overflow-hidden">
        <div className="px-4 sm:px-6 ">
          <BackButton
            className="mb-2"
            fallbackUrl="/marketplace?displayProducts=true"
          />
        </div>
        <div className="min-h-screen bg-background ">
          {/* Hero Section */}

          <div className="bg-card border-b border-border w-full">
            <div className="mx-auto max-w-7xl px-4 sm:px-4 pb-10 ">
              {/* Combined Hero Section: image + product info inside a single wrapper */}
              <ScrollAnimations animation="slideUp" delay={100}>
                <div className="flex flex-col lg:flex-row items-start gap-8 px:0 sm:px-4">
                  <div className="w-full lg:w-1/2">
                    <div className="bg-accent rounded-lg overflow-hidden shadow-lg">
                      <div className="w-full max-w-full mx-auto h-[280px] sm:h-[380px] md:h-[440px] rounded-lg overflow-hidden bg-accent shadow-lg">
                        <ImageSlider
                          urls={validUrls}
                          label={label}
                          selectedIndex={selectedImageIndex}
                        />
                      </div>
                    </div>

                    {validUrls.length > 1 && (
                      <div className="flex gap-3 justify-start items-center mt-2">
                        {validUrls.slice(0, 4).map((url, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setSelectedImageIndex(i)}
                            className={`w-16 h-16 bg-accent rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 ${
                              selectedImageIndex === i
                                ? "ring-2 ring-primary/20"
                                : ""
                            }`}
                          >
                            <Image
                              src={url}
                              width={30}
                              height={30}
                              alt={`Product image ${i + 1}`}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:w-1/2 w-full space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1">
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 text-[hsl(var(--card-foreground))]">
                          {capitalizeFirstLetter(product?.name)}
                        </h1>
                        <div className="flex flex-row sm:flex-row sm:items-center gap-2 sm:gap-4 sm:mt-0">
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
                        </div>
                      </div>

                      <div
                        className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-xs sm:text-sm font-medium w-fit max-w-[260px] leading-tight line-clamp-2"
                        title={primaryCategory}
                      >
                        {primaryCategory}
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-row items-center gap-2 sm:gap-3 my-2 sm:my-0 justify-between">
                      <div className="flex items-center gap-1">
                        <span className="text-3xl sm:text-4xl font-bold text-white">
                          {Number(product?.price ?? 0) === 0
                            ? "FREE"
                            : `${product.price}`}
                        </span>
                        {Number(product?.price ?? 0) > 0 && (
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={32}
                            height={32}
                          />
                        )}
                        {!isOwner && (
                          <div className="block sm:hidden max-w-xs">
                            <BuyNowProductWrapper
                              product={product}
                              user={user}
                              size="sm"
                            />
                          </div>
                        )}
                      </div>

                      <div className="block sm:hidden max-350-hidden flex items-center gap-1 sm:gap-2">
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
                        {/* <ProductWishlistButton productId={product.id} userId={user?.id ?? null} /> */}
                      </div>
                    </div>

                    <div className="hidden sm:flex flex items-center justify-between">
                      <div className="hidden flex items-center gap-2">
                        <StarRating user={user} productId={product.id} />
                      </div>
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
                        {/* <ProductWishlistButton productId={product.id} userId={user?.id ?? null} /> */}
                      </div>
                    </div>

                    {!isOwner && (
                      <div className="hidden pt-2 max-w-xs">
                        <BuyNowProductWrapper
                          product={product}
                          user={user}
                          size="md"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <h3 className="font-semibold text-foreground">
                        What&apos;s included:
                      </h3>
                      <ul className="space-y-1 text-muted-foreground">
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
                      </ul>
                    </div>
                  </div>
                </div>
              </ScrollAnimations>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-7xl mx-auto px-4 py-5 sm:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-3 sm:px-0">
              {/* Left Column - Main Content */}
              <div className="lg:col-span-2 space-y-8 order-2 lg:order-1">
                {/* Description */}
                <ScrollAnimations animation="fadeIn" delay={300}>
                  <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow">
                    <h2 className="text-2xl font-bold text-foreground mb-4">
                      Description
                    </h2>
                    <div className="prose prose-invert max-w-none">
                      <DescriptionToggle description={product?.description} />
                    </div>
                  </div>
                </ScrollAnimations>

                {/* Product Rating */}
                <ScrollAnimations animation="slideUp" delay={400}>
                  <div
                    className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow"
                    data-rating-section
                  >
                    <h2 className="text-2xl font-bold text-foreground mb-4">
                      Ratings
                    </h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <ProductTotalRating
                          productId={product?.id}
                          user={user}
                          onRatingFetched={() => {}}
                        />
                        <div className="text-sm text-muted-foreground">
                          Rate this product
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StarRating user={user} productId={product?.id} />
                        <span className="text-sm text-muted-foreground">
                          {user ? "Click to rate" : "Login to rate"}
                        </span>
                      </div>
                    </div>
                  </div>
                </ScrollAnimations>

                {/* Comments Section */}
                <ScrollAnimations animation="slideUp" delay={450}>
                  <div className="w-full max-w-full overflow-hidden">
                    <ProductCommentsSection
                      productId={product?.id}
                      user={user}
                    />
                  </div>
                </ScrollAnimations>

                {/* FAQ */}
                {/* <ScrollAnimations animation="slideUp" delay={500}>
                <FAQSection />
              </ScrollAnimations> */}
              </div>

              {/* Right Column - Sidebar */}
              <div className="order-1 lg:order-2 space-y-0 sm:space-y-6">
                {/* Purchase Card */}
                <ScrollAnimations
                  animation="slideLeft"
                  delay={200}
                  className="hidden lg:block"
                >
                  <div className=" bg-card rounded-lg border border-border p-6 sticky top-6 shadow-lg hover:shadow-xl transition-shadow">
                    <div className="text-center space-y-4">
                      <div className="text-2xl sm:text-3xl font-bold text-white">
                        {product?.price === 0 ? (
                          <div>FREE</div>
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
                        {product?.user &&
                          typeof product?.user === "object" &&
                          product?.user.id !== user?.id && (
                            <BuyNowProductWrapper
                              product={product}
                              user={user}
                              size="fit"
                            />
                          )}
                      </div>

                      <div className="text-sm text-start text-muted-foreground space-y-1">
                        <p className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500" />
                          Instant access after purchase
                        </p>
                        <p className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500" />
                          30-day money-back guarantee
                        </p>
                        <p className="flex gap-2">
                          <Check className="h-4 w-4 text-green-500" />
                          Lifetime updates included
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollAnimations>
                {/* Product Info */}
                <ScrollAnimations animation="slideLeft" delay={300}>
                  <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow">
                    <h3 className="font-semibold text-foreground mb-4">
                      Product Details
                    </h3>
                    <dl className="mt-4 space-y-2 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <dt className="font-medium text-foreground mr-1">
                          Category:
                        </dt>
                        <dd> {categoryDisplay}</dd>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Created:</span>
                        <span className="text-foreground">
                          {getRelativeTime(createdAt)}
                        </span>
                      </div>
                      {product?.affiliated_with && (
                        <div className="flex justify-between">
                          <dt className="font-medium text-foreground">
                            Affiliated:
                          </dt>
                          <dd>
                            <Link
                              href={product?.affiliated_with}
                              className="text-primary hover:underline"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View
                            </Link>
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </ScrollAnimations>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetailsClient;
