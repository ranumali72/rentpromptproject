"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import type SwiperType from "swiper";
import { useEffect, useState } from "react";
import { Pagination } from "swiper/modules";
import { cn, formatPrice, isVideoUrl } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ImageSliderProps {
  urls: string[];
  price?: number;
  label?: any;
  selectedIndex?: number; // New prop for selected image
  onArrowClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onImageClick?: (index: number) => void;
  // Fires for ANY slide change the swiper itself drives — the hover
  // chevrons, a swipe/drag, or the pagination dots — none of which go
  // through the `selectedIndex` prop. Callers that derive layout (e.g. an
  // aspect-ratio box) from "which image is showing" need this, or they go
  // stale the moment navigation happens via anything other than the
  // parent-controlled `selectedIndex`.
  onSlideChange?: (index: number) => void;
  rounded?: boolean; // Control rounded corners (default: true)
  objectFit?: "cover" | "contain"; // Control image fit
  showBlurBackground?: boolean; // If false (default), background is transparent instead of blurred image
  className?: string;
  // Skip Next's image optimizer and fetch the raw URL instead. Set this when
  // a caller opens the same image in an unoptimized full-screen viewer
  // afterwards — matching URLs means the browser reuses the cached bytes
  // instead of fetching the image a second time.
  unoptimized?: boolean;
}

const ImageSlider = ({
  urls,
  price,
  label,
  selectedIndex = 0,
  onArrowClick,
  onImageClick,
  onSlideChange,
  rounded = true,
  objectFit = "contain",
  showBlurBackground = false,
  className = "",
  unoptimized = false,
}: ImageSliderProps) => {
  const [swiper, setSwiper] = useState<null | SwiperType>(null);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const [slideConfig, setSlideConfig] = useState({
    isBeginning: true,
    isEnd: activeIndex === (urls?.length ?? 0) - 1,
  });
  useEffect(() => {
    swiper?.on("slideChange", ({ activeIndex }) => {
      setActiveIndex(activeIndex);
      setSlideConfig({
        isBeginning: activeIndex === 0,
        isEnd: activeIndex === (urls?.length ?? 0) - 1,
      });
      onSlideChange?.(activeIndex);
    });
  }, [swiper, urls, onSlideChange]);

  // Update swiper when selectedIndex changes
  useEffect(() => {
    if (swiper && selectedIndex !== undefined) {
      swiper.slideTo(selectedIndex);
      setActiveIndex(selectedIndex);
      setSlideConfig({
        isBeginning: selectedIndex === 0,
        isEnd: selectedIndex === (urls?.length ?? 0) - 1,
      });
    }
  }, [swiper, selectedIndex, urls]);

  const activeStyles =
    "active:scale-[0.97] grid opacity-100 hover:scale-105 pointer-events-auto absolute top-1/2 -translate-y-1/2 aspect-square w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 z-50 place-items-center rounded-full border bg-black/60 backdrop-blur-sm border-white/10 shadow-lg ";
  const inactiveStyles = "hidden text-gray-400";

  return (
    <div
      className={cn(
        "group relative h-full w-full overflow-hidden",
        showBlurBackground ? "bg-background" : "bg-transparent",
        rounded ? "rounded-t-lg" : "",
        onImageClick ? "cursor-pointer" : "",
        className
      )}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("button") || target.closest(".swiper-pagination-bullet")) return;
        if (onImageClick) {
          onImageClick(swiper ? swiper.activeIndex : selectedIndex);
        }
      }}
    >
      <p className="absolute top-0 left-0 w-auto px-2 z-20 text-xl bg-gray-100 text-gray-500">
        {label}
      </p>
      <p className="absolute bottom-0 w-auto px-2 z-20 text-md bg-primary text-primary-foreground">
        {price && formatPrice(price)}
      </p>
      <div className="absolute z-10 inset-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition pointer-events-none">
        <button
          onClick={(e) => {
            e.preventDefault();
            if (onArrowClick) onArrowClick(e); // Call the prop function
            swiper?.slideNext();
          }}
          className={cn(activeStyles, "right-3 transition", {
            [inactiveStyles]: slideConfig.isEnd,
            "hover:bg-white/20 text-white opacity-100":
              !slideConfig.isEnd,
          })}
          aria-label="next image"
        >
          <ChevronRight className="h-4 w-4 text-white" />
        </button>
        <button
          onClick={(e) => {
            e.preventDefault();
            if (onArrowClick) onArrowClick(e); // Call the prop function
            swiper?.slidePrev();
          }}
          className={cn(activeStyles, "left-3 transition", {
            [inactiveStyles]: slideConfig.isBeginning,
            "hover:bg-white/20 text-white opacity-100":
              !slideConfig.isBeginning,
          })}
          aria-label="previous image"
        >
          <ChevronLeft className="h-4 w-4 text-white" />
        </button>
      </div>

      <Swiper
        pagination={{
          renderBullet: (_, className) => {
            return `<span class="rounded-full transition ${className}"></span>`;
          },
          clickable: true,
        }}
        onSwiper={(swiper) => setSwiper(swiper)}
        onClick={(swiper) => {
          if (onImageClick) {
            onImageClick(swiper.activeIndex);
          }
        }}
        spaceBetween={50}
        modules={[Pagination]}
        slidesPerView={1}
        allowTouchMove={true}
        simulateTouch={true}
        grabCursor={true}
        className="h-full w-full"
      >
        {urls.length > 0 ? (
          <>
            {urls.map((url, i) => {
              const resolvedSrc =
                typeof url === "string" &&
                (url.startsWith("http") || url.startsWith("/"))
                  ? url
                  : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";
              if (isVideoUrl(resolvedSrc)) {
                return (
                  <SwiperSlide
                    key={i}
                    className="-z-10 relative h-full w-full overflow-hidden flex items-center justify-center bg-transparent"
                  >
                    <div className="absolute inset-0 z-10">
                      {/* Plays like a GIF. muted + playsInline are required for
                          browsers to allow autoplay; only the active slide plays. */}
                      <video
                        src={resolvedSrc}
                        muted
                        loop
                        playsInline
                        preload={i <= 1 ? "auto" : "metadata"}
                        className={`h-full w-full ${objectFit === "cover" ? "object-cover" : "object-contain"} drop-shadow-2xl`}
                        ref={(el) => {
                          if (!el) return;
                          if (i === activeIndex) el.play().catch(() => {});
                          else el.pause();
                        }}
                      />
                    </div>
                  </SwiperSlide>
                );
              }
              return (
                <SwiperSlide
                  key={i}
                  className={cn(
                    "-z-10 relative h-full w-full overflow-hidden flex items-center justify-center",
                    showBlurBackground ? "bg-black/5 dark:bg-white/5" : "bg-transparent"
                  )}
                >
                  {/* Blurred Background Layer (only if showBlurBackground is true) */}
                  {showBlurBackground && (
                    <div className="absolute inset-0 z-0">
                      <Image
                        fill
                        src={resolvedSrc}
                        alt=""
                        className="object-cover opacity-50 blur-2xl scale-125 pointer-events-none"
                        loading={i <= 1 ? "eager" : "lazy"}
                        priority={i === 0}
                        draggable={false}
                        unoptimized={unoptimized}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>
                  )}

                  {/* Foreground Image (Uncropped) */}
                  <div className="absolute inset-0 z-10">
                    <Image
                      fill
                      src={resolvedSrc}
                      alt="Product image"
                      className={`${objectFit === "cover" ? "object-cover" : "object-contain"} drop-shadow-2xl`}
                      loading={i <= 1 ? "eager" : "lazy"}
                      priority={i === 0}
                      draggable={false}
                      unoptimized={unoptimized}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                </SwiperSlide>
              );
            })}
          </>
        ) : (
          <div
            className={cn(
              "-z-10 relative h-full w-full overflow-hidden flex items-center justify-center",
              showBlurBackground ? "bg-black/5 dark:bg-white/5" : "bg-transparent"
            )}
          >
            {showBlurBackground && (
              <div className="absolute inset-0 z-0">
                <Image
                  fill
                  className="object-cover opacity-50 blur-2xl scale-125 pointer-events-none"
                  src="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"
                  alt=""
                />
              </div>
            )}
            <div className="absolute inset-0 z-10">
              <Image
                fill
                loading="eager"
                priority
                draggable={false}
                className={`object-center drop-shadow-2xl ${objectFit === "cover" ? "object-cover" : "object-contain"}`}
                src="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"
                alt="Product image"
              />
            </div>
          </div>
        )}
      </Swiper>
    </div>
  );
};

export default ImageSlider;
