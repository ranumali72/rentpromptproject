"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import type SwiperType from "swiper";
import { useEffect, useState } from "react";
import { Pagination } from "swiper/modules";
import { cn, formatPrice } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ImageSliderProps {
  urls: string[];
  price?: number;
  label?: any;
  selectedIndex?: number; // New prop for selected image
  onArrowClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onImageClick?: (index: number) => void;
  rounded?: boolean; // Control rounded corners (default: true)
}

const ImageSlider = ({
  urls,
  price,
  label,
  selectedIndex = 0,
  onArrowClick,
  onImageClick,
  rounded = true,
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
    });
  }, [swiper, urls]);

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
    "active:scale-[0.97] grid opacity-100 hover:scale-105 pointer-events-auto absolute top-1/2 -translate-y-1/2 aspect-square w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 z-50 place-items-center rounded-full border-2 bg-white/[0.4] border-zinc-300/[0.4] ";
  const inactiveStyles = "hidden text-gray-400";

  return (
    <div
      className={`group relative bg-background h-full w-full overflow-hidden ${rounded ? "rounded-t-lg" : ""} ${onImageClick ? "cursor-pointer" : ""}`}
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
            "hover:bg-primary-300 text-primary-800 opacity-100":
              !slideConfig.isEnd,
          })}
          aria-label="next image"
        >
          <ChevronRight className="h-4 w-4 text-indigo-700" />
        </button>
        <button
          onClick={(e) => {
            e.preventDefault();
            if (onArrowClick) onArrowClick(e); // Call the prop function
            swiper?.slidePrev();
          }}
          className={cn(activeStyles, "left-3 transition", {
            [inactiveStyles]: slideConfig.isBeginning,
            "hover:bg-primary-300 text-primary-800 opacity-100":
              !slideConfig.isBeginning,
          })}
          aria-label="previous image"
        >
          <ChevronLeft className="h-4 w-4 text-indigo-700" />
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
              return (
                <SwiperSlide
                  key={i}
                  className="-z-10 relative h-full w-full overflow-hidden"
                >
                  {/* object-contain: show the whole image un-distorted. Any
                      leftover space (aspect ratio mismatch with this fixed-
                      height box) is left transparent, showing the parent
                      panel's own background instead of a cropped/stretched
                      or artificially-filled image. */}
                  <Image
                    fill
                    src={resolvedSrc}
                    alt="Product image"
                    className="object-contain"
                    loading="eager"
                    priority={i === 0}
                    draggable={false}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </SwiperSlide>
              );
            })}
          </>
        ) : (
          <Image
            //loader={( url) => `https://dev.rentprompts.com/${url}`}
            fill
            loading="eager"
            priority
            draggable={false}
            className="-z-10 h-full w-full object-contain object-center"
            src={
              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"
            }
            alt="Product image"
          />
        )}
      </Swiper>
    </div>
  );
};

export default ImageSlider;
