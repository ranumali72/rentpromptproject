"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

import ProductLikeButton from "./ProductLikeButton";
import ProductShareButton from "./ProductShareButton";

interface StickyHeaderProps {
  productName: string;
  productPrice: number;
  productUrl: string;
  productId: string;
  userId: string | null;
  initialLikes: number;
  isInitiallyLiked: boolean;
  productImage?: string;
}

const StickyHeader = ({
  productName,
  productPrice,
  productUrl,
  productId,
  userId,
  initialLikes,
  isInitiallyLiked,
  productImage
}: StickyHeaderProps) => {
  const [isSticky, setIsSticky] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsSticky(currentScrollY > 60);
      setIsScrolled(currentScrollY > lastScrollY && currentScrollY > 100);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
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
        <div className="flex items-center justify-between w-full min-h-[56px] sm:min-h-[64px]">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            <div className="relative flex-shrink-0 w-8 h-8 sm:w-12 sm:h-12 bg-accent rounded-lg overflow-hidden">
              {productImage && (
                <Image
                  src={productImage}
                  alt={productName}
                  fill
                  sizes="(max-width: 640px) 32px, 48px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-sm sm:text-lg font-semibold truncate text-foreground">
                {productName}
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-xl font-bold text-white">
                  {productPrice === 0 ? "FREE" : (
                    <div className="flex items-center">
                      <span>{productPrice}</span>
                      <Image
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="Coin"
                        width={20}
                        height={20}
                        className="ml-1"
                      />
                    </div>
                  )}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <ProductLikeButton
              productId={productId}
              initialLikes={initialLikes}
              isInitiallyLiked={isInitiallyLiked}
              userId={userId}
            />
            <ProductShareButton
              productName={productName}
              productUrl={productUrl}
              productImage={productImage}
            />
            <button
              onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_SERVER_URL}/api/purchases/purchaseProduct?productId=${productId}`}
              className="bg-gradient-to-r from-primary to-secondary text-white rounded-md px-3 py-1.5 text-sm font-semibold hover:scale-105 transition-all duration-300 shadow-lg"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default StickyHeader;
