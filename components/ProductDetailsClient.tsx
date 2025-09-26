"use client";

import { useState } from "react";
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
  createdAt
}: ProductDetailsClientProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const getRelativeTime = (dateString: string): string => {
    const createdAt = new Date(dateString).getTime(); // Convert to timestamp (number)
    const now = new Date().getTime(); // Convert to timestamp (number)
    const diffInMs = now - createdAt; // Now both are numbers

    const diffInSec = Math.floor(diffInMs / 1000);
    const diffInMin = Math.floor(diffInSec / 60);
    const diffInHours = Math.floor(diffInMin / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInMonths / 12);

    if (diffInYears > 0)
      return ` ${diffInYears} Year${diffInYears > 1 ? "s" : ""} ago`;
    if (diffInMonths > 0)
      return ` ${diffInMonths} Month${diffInMonths > 1 ? "s" : ""} ago`;
    if (diffInDays > 0)
      return ` ${diffInDays} Day${diffInDays > 1 ? "s" : ""} ago`;
    if (diffInHours > 0)
      return ` ${diffInHours} Hour${diffInHours > 1 ? "s" : ""} ago`;
    if (diffInMin > 0)
      return ` ${diffInMin} Minute${diffInMin > 1 ? "s" : ""} ago`;
    return "Created just now";
  };

  return (
    <>
      {/* Sticky Header */}
      <StickyHeader
        productName={product?.name}
        productPrice={product?.price}
        productUrl={`${process.env.NEXT_PUBLIC_SITE_URL}/product/${product?.slug}`}
        productId={product.id}
        userId={user?.id ?? null}
        initialLikes={likes}
        isInitiallyLiked={isInitiallyLiked}
        productImage={validUrls[0]}
      />

      <div className="min-h-screen bg-background pt-16 md:pt-17">
        {/* Hero Section */}
        <div className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-0">
              {/* Combined Hero Section: image + product info inside a single wrapper */}
              <ScrollAnimations animation="slideUp" delay={100}>
                <div className="flex flex-col lg:flex-row items-start gap-8 px-4">
                  <div className="lg:w-1/2 pl-4 pr-4 w-full">
                    {/* Main Product Image */}
                    <div className="bg-accent rounded-lg overflow-hidden shadow-lg">
                      <div className="w-full h-[440px]">
                        <ImageSlider urls={validUrls} label={label} selectedIndex={selectedImageIndex} />
                      </div>
                    </div>

                    {/* Thumbnail Gallery - Bottom Side */}
                    {validUrls.length > 1 && (
                      <div className="flex gap-3 justify-start items-center mt-4">
                        {validUrls.slice(0, 4).map((url, i) => (
                          <div 
                            key={i} 
                            onClick={() => setSelectedImageIndex(i)}
                            className={`w-16 h-16 bg-accent rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer ${
                              selectedImageIndex === i 
                                ? 'ring-2 ring-primary/20' 
                                : ''
                            }`}
                          >
                            <img
                              src={url}
                              alt={`Product image ${i + 1}`}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:w-1/2 w-full space-y-6">
                  {/* Title and Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2 leading-tight truncate">
                        {product?.name}
                      </h1>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <div className="rounded-full w-8 h-8 overflow-hidden">
                            <Image
                              src={userImage ?? "/png/avatar/2.png"}
                              alt=""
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
                          <Check className="h-4 w-4" />
                          <span className="text-sm">Verified</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm font-medium w-fit">
                      {product.product_type || label || "Category: General"}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl sm:text-4xl font-bold text-white">
                        {product.price === 0 ? "FREE" : `${product.price}`}
                      </span>
                      {product.price > 0 && (
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={32}
                          height={32}
                        />
                      )}
                    </div>
                    <span className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm font-medium w-fit">
                      Category: {product.product_type || label || "General"}
                    </span>
                  </div>

                  {/* Rating and Action Buttons */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <StarRating user={user} productId={product.id} />
                    </div>
                    <div className="flex items-center gap-1">
                      <ProductLikeButton
                        productId={product.id}
                        initialLikes={likes}
                        isInitiallyLiked={isInitiallyLiked}
                        userId={user?.id ?? null}
                      />
                      <ProductShareButton
                        productName={product?.name}
                        productUrl={`${process.env.NEXT_PUBLIC_SITE_URL}/product/${product?.slug}`}
                        productImage={validUrls[0]}
                      />
                      <ProductWishlistButton
                        productId={product.id}
                        userId={user?.id ?? null}
                      />
                    </div>
                  </div>

                  {/* Purchase Button */}
                  {product?.user && typeof product.user === 'object' && product.user.id !== user?.id && (
                    <div className="pt-4 flex justify-start">
                      <button
                        onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_SERVER_URL}/api/purchases/purchaseProduct?productId=${product.id}`}
                        className="bg-gradient-to-r from-primary to-secondary text-white rounded-md px-4 py-2 text-sm font-semibold hover:scale-105 transition-all duration-300 shadow-lg"
                      >
                        Buy Now
                      </button>
                    </div>
                  )}

                  {/* Key Features */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-foreground">What&apos;s included:</h3>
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
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Description */}
              <ScrollAnimations animation="fadeIn" delay={300}>
                <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow">
                  <h2 className="text-2xl font-bold text-foreground mb-4">Description</h2>
                  <div className="prose prose-invert max-w-none">
                    <DescriptionToggle description={product.description} />
                  </div>
                </div>
              </ScrollAnimations>

              {/* Product Rating */}
              <ScrollAnimations animation="slideUp" delay={400}>
                <div className="bg-card rounded-lg border border-border p-6 shadow-lg hover:shadow-xl transition-shadow" data-rating-section>
                  <h2 className="text-2xl font-bold text-foreground mb-4">Ratings</h2>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <ProductTotalRating productId={product.id} user={user} onRatingFetched={() => {}} />
                      <div className="text-sm text-muted-foreground">
                        Rate this product
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StarRating user={user} productId={product.id}  />
                      <span className="text-sm text-muted-foreground">
                        {user ? "Click to rate" : "Login to rate"}
                      </span>
                    </div>
                  </div>
                </div>
              </ScrollAnimations>

              {/* Comments Section */}
              <ScrollAnimations animation="slideUp" delay={450}>
                <ProductCommentsSection productId={product.id} user={user} />
              </ScrollAnimations>

              {/* FAQ */}
              <ScrollAnimations animation="slideUp" delay={500}>
                <FAQSection />
              </ScrollAnimations>

            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Purchase Card */}
              <ScrollAnimations animation="slideLeft" delay={200}>
                <div className="bg-card rounded-lg border border-border p-6 sticky top-6 shadow-lg hover:shadow-xl transition-shadow">
                  <div className="text-center space-y-4">
                    <div className="text-2xl sm:text-3xl font-bold text-white">
                      {product.price === 0 ? "FREE" : (
                        <div className="flex items-center justify-center">
                          <span>{product.price}</span>
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={25}
                            height={25}
                            className="ml-2"
                          />
                        </div>
                      )}
                    </div>
                    
                    {product?.user && typeof product.user === 'object' && product.user.id !== user?.id && (
                      <div className="w-full">
                        <BuyNowProductWrapper product={product} user={user} />
                      </div>
                    )}

                    <div className="text-sm text-muted-foreground space-y-1">
                      <p className="flex items-center justify-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Instant access after purchase
                      </p>
                      <p className="flex items-center justify-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        30-day money-back guarantee
                      </p>
                      <p className="flex items-center justify-center gap-2">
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
                  <h3 className="font-semibold text-foreground mb-4">Product Details</h3>
                  <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                      <span className="text-muted-foreground">Category:</span>
                      <span className="text-foreground">{product.product_type || label || "General"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Created:</span>
                      <span className="text-foreground">{getRelativeTime(createdAt)}</span>
                    </div>
                    {product.affiliated_with && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Affiliated:</span>
                        <a
                          href={product.affiliated_with}
                          className="text-primary hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </ScrollAnimations>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetailsClient;
