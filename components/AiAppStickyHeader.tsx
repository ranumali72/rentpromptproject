"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import LikeButton from "@/components/RappLikeButton";
import ShareButton from "@/components/ui/ShareButton";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { isVideoUrl } from "@/lib/utils";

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
  onTryNow?: () => void;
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
  onTryNow,
}: AiAppStickyHeaderProps) => {
  const [isSticky, setIsSticky] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);
  const [liked, setLiked] = useState(isInitiallyLiked);
  const lastScrollYRef = useRef(0);
  const { openModal } = useAuthModal();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsSticky(currentScrollY > 60);

      const scrollingDown = currentScrollY > lastScrollYRef.current;
      setIsScrolled(scrollingDown && currentScrollY > 100);

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setLikeCount(likes);
  }, [likes]);

  useEffect(() => {
    setLiked(isInitiallyLiked);
  }, [isInitiallyLiked]);

  if (!isSticky) return null;

  const shareUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/ai-apps/${appSlug}`;

  const handleTryNowClick = () => {
    if (onTryNow) {
      onTryNow();
      return;
    }

    if (!userId) {
      openModal("signin");
      return;
    }

    if (typeof window !== "undefined") {
      window.location.href = `/ai-apps/${appSlug}?run=true`;
    }
  };

  return (
    <header className="fixed inset-x-0 bottom-0 z-50 w-full bg-[hsl(var(--background))] backdrop-blur-md md:top-[var(--rp-announcement-h,0px)] md:bottom-auto">
      <div
        className={`${isScrolled ? "md:py-3 py-2" : "md:py-4 py-3"} px-4 sm:px-6 md:px-8 bg-[hsl(var(--background))]/95 text-[hsl(var(--foreground))] border-t border-[hsl(var(--border))] relative transition-all duration-300 rounded-t-[var(--radius)] w-full md:border-b md:border-t-0 md:rounded-t-none md:rounded-b-[var(--radius)]`}
      >
        <div className="flex min-h-[56px] w-full items-center justify-between sm:min-h-[64px]">
          <div className="flex flex-1 min-w-0 items-center gap-3 sm:gap-4">
            <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-accent sm:h-12 sm:w-12">
              {typeof previewImage === "string" &&
              (previewImage.startsWith("http") ||
                previewImage.startsWith("/")) ? (
                isVideoUrl(previewImage) ? (
                  <video
                    src={previewImage}
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={previewImage}
                    alt={appName}
                    fill
                    sizes="(max-width: 640px) 40px, 48px"
                    className="object-cover"
                  />
                )
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              {/* Not an <h1>: globals.css forced it to 30px on mobile. text-xs was
                  never actually rendered, so it was never validated. */}
              <p className="truncate text-sm font-medium leading-snug text-muted-foreground sm:text-base">
                {appName}
              </p>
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
            {/* Like & Share are desktop-only; on mobile the docked header keeps
                just the Try Now action to save space. */}
            <div className="hidden md:flex items-center gap-2">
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
              <ShareButton
                title={appName}
                url={shareUrl}
                headerText="Share this app"
                shareText="Check out this AI app:"
              />
            </div>
            <button
              type="button"
              onClick={handleTryNowClick}
              className="inline-flex items-center justify-center rounded-[var(--radius)] bg-gradient-to-tr from-violet-500 to-primary to-40% px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:text-sm"
            >
              Try Now
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AiAppStickyHeader;
