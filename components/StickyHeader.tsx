"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

import ProductLikeButton from "./ProductLikeButton";
import ProductShareButton from "./ProductShareButton";
import BuyNowProductWrapper from "./BuyNowProductWrapper";
import { Product, User } from "@/server/payload-types";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";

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
}: StickyHeaderProps) => {
  const [isSticky, setIsSticky] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(isInitiallyLiked);

  const buyer = user ?? null;
  const ownerId =
    typeof product?.user === "object" && product?.user ? product.user.id : null;
  const isOwner = ownerId && buyer?.id ? ownerId === buyer.id : false;
  const displayPrice =
    typeof product?.price === "number" ? product.price : productPrice;

  useEffect(() => {
    setLikes(initialLikes);
  }, [initialLikes]);

  useEffect(() => {
    setLiked(isInitiallyLiked);
  }, [isInitiallyLiked]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsSticky(currentScrollY > 60);
      setIsScrolled(currentScrollY > lastScrollY && currentScrollY > 100);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  if (!isSticky) return null;

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-[hsl(var(--background))] backdrop-blur-md">
      <div
        className={`${
          isScrolled ? "md:py-3 py-2" : "md:py-4 py-3"
        } px-4 sm:px-6 md:px-8
        bg-[hsl(var(--background))]/95 text-[hsl(var(--foreground))]
        border-b border-[hsl(var(--border))]
        relative transition-all duration-300
        rounded-b-[var(--radius)] w-full`}
      >
        {/* Right side - Desktop & Mobile combined */}
        <div className="flex items-center justify-between gap-3 w-full min-h-[56px] sm:min-h-[64px]">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            <div className="relative flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-accent rounded-lg overflow-hidden">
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
            <div className="min-w-0 flex-1">
              <h1 className="text-sm sm:text-lg font-semibold truncate text-foreground">
                    {capitalizeFirstLetter(productName)}
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-xl font-bold text-white">
                  {Number(displayPrice ?? 0) === 0 ? (
                    <span>FREE</span>
                  ) : (
                    <span className="flex items-center">
                      <span>{Number(displayPrice).toLocaleString()}</span>
                      <Image
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="Coin"
                        width={20}
                        height={20}
                        className="ml-1"
                      />
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-2 flex-shrink-0">
            <ProductLikeButton
              productId={productId}
              initialLikes={likes}
              isInitiallyLiked={liked}
              userId={userId}
              onLikeChange={(nextLikes, isLike) => {
                setLikes(nextLikes);
                setLiked(isLike);
                onLikeChange?.(nextLikes, isLike);
              }}
            />
            <ProductShareButton
              productName={productName}
              productUrl={productUrl}
              productImage={productImage}
            />
            {product && !isOwner ? (
              <div className="min-w-[120px] hidden sm:flex">
                <BuyNowProductWrapper
                  product={product}
                  user={buyer ?? null}
                  size="md"
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
};

export default StickyHeader;
