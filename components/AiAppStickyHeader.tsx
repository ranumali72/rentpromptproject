"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import LikeButton from "@/components/RappLikeButton";
import AiAppShareButton from "@/components/AiAppShareButton";
import AiAppWishlistButton from "@/components/AiAppWishlistButton";

interface AiAppStickyHeaderProps {
  appId: string;
  appName: string;
  appSlug: string;
  totalPrice: number;
  previewImage?: string;
  likes: number;
  isInitiallyLiked: boolean;
  userId: string | null;
  onLikeChange?: (likeCount: number, isLiked: boolean) => void;
}

const AiAppStickyHeader = ({
  appId,
  appName,
  appSlug,
  totalPrice,
  previewImage,
  likes,
  isInitiallyLiked,
  userId,
  onLikeChange,
}: AiAppStickyHeaderProps) => {
  const [isSticky, setIsSticky] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);
  const [liked, setLiked] = useState(isInitiallyLiked);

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

  useEffect(() => {
    setLikeCount(likes);
  }, [likes]);

  useEffect(() => {
    setLiked(isInitiallyLiked);
  }, [isInitiallyLiked]);

  if (!isSticky) return null;

  const shareUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? process.env.PAYLOAD_PUBLIC_SITE_URL ?? "https://rentprompts.ai"}/ai-apps/${appSlug}`;

  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-[hsl(var(--background))] backdrop-blur-md">
      <div
        className={`${isScrolled ? "md:py-3 py-2" : "md:py-4 py-3"} px-4 sm:px-6 md:px-8 bg-[hsl(var(--background))]/95 text-[hsl(var(--foreground))] border-b border-[hsl(var(--border))] relative transition-all duration-300 rounded-b-[var(--radius)] w-full`}
      >
        <div className="flex min-h-[56px] w-full items-center justify-between sm:min-h-[64px]">
          <div className="flex flex-1 min-w-0 items-center gap-3 sm:gap-4">
            <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-accent sm:h-12 sm:w-12">
              {previewImage ? (
                <Image src={previewImage} alt={appName} fill sizes="(max-width: 640px) 40px, 48px" className="object-cover" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-sm font-semibold text-foreground sm:text-lg">{appName}</h1>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white sm:text-xl">
                  {totalPrice === 0 ? (
                    "FREE"
                  ) : (
                    <span className="flex items-center">
                      <span>{totalPrice}</span>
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

          <div className="flex flex-shrink-0 items-center gap-1 sm:gap-2">
            <LikeButton
              productId={appId}
              initialLikes={likeCount}
              isInitiallyLiked={liked}
              userId={userId}
              onLikeChange={(nextLikes, nextLiked) => {
                setLikeCount(nextLikes);
                setLiked(nextLiked);
                onLikeChange?.(nextLikes, nextLiked);
              }}
            />
            <AiAppShareButton appName={appName} appUrl={shareUrl} appImage={previewImage} />
            <AiAppWishlistButton appId={appId} userId={userId} />
            <a
              href={userId ? `/ai-apps/${appSlug}?run=true` : "/login"}
              className="inline-flex items-center justify-center rounded-[var(--radius)] border border-border bg-gradient-to-r from-primary to-secondary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:text-sm"
            >
              Try Now
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AiAppStickyHeader;
