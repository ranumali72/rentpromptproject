"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

import ProductLikeButton from "./ProductLikeButton";
import ProductShareButton from "./ProductShareButton";
import BuyNowProductWrapper from "./BuyNowProductWrapper";
import { Product, User } from "@/server/payload-types";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import {
  formatGuestPrice,
  GuestCurrency,
} from "@/lib/utils/guestCurrency";

interface StickyHeaderProps {
  productName: string;
  productPrice: number;
  productUrl: string;
  productId: string;
  userId: string | null;
  initialLikes: number;
  isInitiallyLiked: boolean;
  productImage?: string;
  onLikeChange?: (likeCount: number, isLiked: boolean) => void;
  product?: Product;
  user?: User | null;
  /**
   * When set, guests (logged-out users) see the price localized to this
   * currency (INR/USD) instead of Joules. Product Slug Page only; omitting it
   * preserves the original Joule display.
   */
  guestCurrency?: GuestCurrency;
}

const StickyHeader = ({
  productName,
  productPrice,
  productUrl,
  productId,
  userId,
  initialLikes,
  isInitiallyLiked,
  productImage,
  onLikeChange,
  product,
  user,
  guestCurrency,
}: StickyHeaderProps) => {
  const [isSticky, setIsSticky] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(isInitiallyLiked);
 const lastScrollYRef = useRef(0);
  const buyer = user ?? null;
  const ownerId =
    typeof product?.user === "object" && product?.user ? product.user.id : null;
  const isOwner = ownerId && buyer?.id ? ownerId === buyer.id : false;
  const showBuy = Boolean(product) && !isOwner;
  const displayPrice =
    typeof product?.price === "number" ? product.price : productPrice;
  // Show localized guest currency only when the parent opts in (Product Slug
  // Page) and the visitor is a guest; otherwise keep the Joule display.
  const showGuestPrice = !buyer && !!guestCurrency;

 

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsSticky(currentScrollY > 60);
        const scrollingDown = currentScrollY > lastScrollYRef.current;
      setIsScrolled(scrollingDown && currentScrollY > 100);
      // setLastScrollY(currentScrollY);
      lastScrollYRef.current = currentScrollY;
    };

   window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

   useEffect(() => {
    setLikes(initialLikes);
  }, [initialLikes]);

  useEffect(() => {
    setLiked(isInitiallyLiked);
  }, [isInitiallyLiked]);
  if (!isSticky) return null;

  // Build the price label to embed inside the mobile Buy Now button
  const renderMobileLabel = () => {
    const hasDiscount =
      typeof product?.discountedPrice === "number" &&
      product.discountedPrice >= 0 &&
      product.discountedPrice < (product?.price || 0);
    const effectivePrice = hasDiscount
      ? product!.discountedPrice!
      : displayPrice;

    if (Number(effectivePrice ?? 0) === 0) return "Buy Now - FREE";
    if (showGuestPrice)
      return `Buy Now - ${formatGuestPrice(effectivePrice!, guestCurrency!)}`;

    return (
      <span className="inline-flex items-center justify-center gap-1.5">
        <span>Buy Now - {Number(effectivePrice).toLocaleString()}</span>
        <Image
          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
          alt="Coin"
          width={18}
          height={18}
          className="inline-block shrink-0"
        />
      </span>
    );
  };

  return (
    <header className="fixed inset-x-0 bottom-0 z-50 w-full bg-[hsl(var(--background))] backdrop-blur-md md:top-[var(--rp-announcement-h,0px)] md:bottom-auto">
      <style jsx global>{`
        @keyframes shake {
          0%, 90%, 100% { transform: rotate(0deg); }
          92% { transform: rotate(3deg); }
          94% { transform: rotate(-3deg); }
          96% { transform: rotate(3deg); }
          98% { transform: rotate(-3deg); }
        }
        .btn-shake {
          animation: shake 3s infinite;
        }
      `}</style>
      <div
        className={`${
          isScrolled ? "md:py-3 py-2.5" : "md:py-4 py-3"
        } px-4 sm:px-6 md:px-8
        bg-[hsl(var(--background))]/95 text-[hsl(var(--foreground))]
        border-t border-[hsl(var(--border))] shadow-[0_-4px_24px_rgba(0,0,0,0.3)]
        sm:border-t-0 sm:border-b sm:border-[hsl(var(--border))] sm:shadow-none
        relative transition-all duration-300
        rounded-b-[var(--radius)] w-full
        md:border-b md:border-t-0 md:rounded-t-none md:rounded-b-[var(--radius)]
        `}
      >
        {/* ── Mobile: full-width Buy Now button with price ── */}
        <div className="md:hidden flex items-center w-full min-h-[52px]">
          <BuyNowProductWrapper
            product={product}
            user={buyer ?? null}
            size="xl"
            className="btn-shake w-full"
            mobileLabel={renderMobileLabel()}
          />
        </div>

        {/* ── Desktop: original layout with image, name, price, actions ── */}
        <div className="hidden md:flex items-center justify-between gap-2 sm:gap-3 w-full min-h-[52px] sm:min-h-[64px]">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            <div className="relative flex-shrink-0 w-9 h-9 sm:w-12 sm:h-12 bg-accent rounded-lg overflow-hidden">
              {productImage && (
                <Image
                  src={
                    productImage ||
                    "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"
                  }
                  alt={productName}
                  fill
                  sizes="(max-width: 640px) 32px, 48px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-sm font-medium leading-snug truncate text-muted-foreground">
                {capitalizeFirstLetter(productName)}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-xl font-bold text-white">
                  {typeof product?.discountedPrice === 'number' && product.discountedPrice >= 0 && product.discountedPrice < (product?.price || 0) ? (
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <span>{product.discountedPrice === 0 ? "FREE" : showGuestPrice ? formatGuestPrice(product.discountedPrice, guestCurrency!) : Number(product.discountedPrice).toLocaleString()}</span>
                        {product.discountedPrice > 0 && !showGuestPrice && (
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={20}
                            height={20}
                            className="w-4 h-4 sm:w-5 sm:h-5"
                          />
                        )}
                      </span>
                      <span className="flex items-center gap-1 text-sm sm:text-base text-white font-semibold line-through opacity-90">
                        <span>{showGuestPrice ? formatGuestPrice(displayPrice, guestCurrency!) : Number(displayPrice).toLocaleString()}</span>
                        {!showGuestPrice && (
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={14}
                            height={14}
                            className="w-3 h-3 sm:w-4 sm:h-4 opacity-80"
                          />
                        )}
                      </span>
                    </div>
                  ) : Number(displayPrice ?? 0) === 0 ? (
                    <span>FREE</span>
                  ) : showGuestPrice ? (
                    <span>{formatGuestPrice(displayPrice, guestCurrency!)}</span>
                  ) : (
                    <span className="flex items-center">
                      <span>{Number(displayPrice).toLocaleString()}</span>
                      <Image
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="Coin"
                        width={20}
                        height={20}
                        className="w-4 h-4 sm:w-5 sm:h-5 ml-1"
                      />
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-2 flex-shrink-0">
            {/* Like & Share are desktop-only */}
            <div className="hidden md:flex items-center gap-2">
              <ProductLikeButton
                productId={productId}
                initialLikes={likes}
                isInitiallyLiked={liked}
                userId={userId}
                onLikeChange={(likeCount, isLiked) => {
                  setLikes(likeCount);
                  setLiked(isLiked);
                  onLikeChange?.(likeCount, isLiked);
                }}
              />
              <ProductShareButton
                productName={productName}
                productUrl={productUrl}
                productImage={productImage}
              />
            </div>
            <div className="min-w-[116px] sm:min-w-[128px] flex">
              <BuyNowProductWrapper
                product={product}
                user={buyer ?? null}
                size="md"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default StickyHeader;
