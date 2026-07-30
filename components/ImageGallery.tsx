
"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ImageGalleryProps {
  images: string[];
  baseSlug?: string;
  imageData?: Array<{ image: any }>;
  /** Optional controlled selection — lets a parent (e.g. download/share actions,
   * or a fullscreen editor's own prev/next) know and drive which image is
   * currently showing. Uncontrolled (internal state) when omitted, so every
   * existing/future caller that doesn't pass these keeps working exactly as
   * before. */
  currentIndex?: number;
  onIndexChange?: (index: number) => void;
}

/**
 * Main image + thumbnail strip for browsing a multi-output generation.
 * Selecting a thumbnail (or the prev/next arrows) only changes which image is
 * shown here — it never opens a fullscreen view itself. Fullscreen editing is
 * a separate, explicit action the caller wires up (e.g. an "Open in Editor"
 * button next to this component), so there's exactly one way into fullscreen,
 * not two competing ones.
 */
const ImageGallery: React.FC<ImageGalleryProps> = ({ images, baseSlug, imageData, currentIndex, onIndexChange }) => {
  const [internalIndex, setInternalIndex] = useState<number>(0);
  const currentImageIndex = currentIndex ?? internalIndex;
  const setCurrentImageIndex = (updater: number | ((prev: number) => number)) => {
    const next = typeof updater === "function" ? (updater as (prev: number) => number)(currentImageIndex) : updater;
    setInternalIndex(next);
    onIndexChange?.(next);
  };
  const placeholderImage = "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";

  const isImageUrl = (url?: string) => {
    if (!url) return false;
    // Callers (TestRunPanel/RentForm) blob-convert generated URLs to `data:` URIs
    // before passing them here, so a plain file-extension check alone would
    // reject every real image and silently fall back to the placeholder.
    if (url.startsWith('data:image/') || url.startsWith('blob:')) return true;
    return /\.(jpeg|jpg|gif|png|webp|avif)$/i.test(url.split('?')[0]);
  };

  // Cache-busting timestamp for the fallback branch below — computed ONCE per
  // `images` array (i.e. once per generation), not on every render. The old
  // code called `Date.now()` inline on every call, which changes on every
  // single render (any state update anywhere on the page), so next/image saw
  // a "new" URL constantly, aborted/restarted the fetch every time, and the
  // image could end up never finishing a load — invisible thumbnails/main
  // image under any real render churn. Freshly-generated URLs (our case) are
  // already unique per image, so busting isn't even needed for them; this
  // just makes the (still-supported) fallback safe rather than removing it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fallbackTs = useMemo(() => Date.now(), [images]);

  const getImageUrl = (url: string, index: number) => {
    if (!isImageUrl(url)) return placeholderImage;

    // data:/blob: URIs are self-contained and already unique per fetch —
    // appending a `?ts=` query string would corrupt a data: URI's payload.
    if (url.startsWith('data:') || url.startsWith('blob:')) return url;

    // If we have the full image data, use the updatedAt timestamp
    if (imageData?.[index]?.image?.updatedAt) {
      const timestamp = new Date(imageData[index].image.updatedAt).getTime();
      return `${url}${url.includes('?') ? '&' : '?'}ts=${timestamp}`;
    }

    // Stable per-generation fallback (see fallbackTs above) — not recomputed
    // on every render.
    return `${url}${url.includes('?') ? '&' : '?'}ts=${fallbackTs}`;
  };

  const currentImage = images[currentImageIndex]
    ? getImageUrl(images[currentImageIndex], currentImageIndex)
    : placeholderImage;

  const handleImageClick = (index: number, e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentImageIndex(index);
  };

  const handleNextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handlePreviousImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (baseSlug) {
      const handleRouteChange = () => {
        if (!window.location.pathname.includes(baseSlug)) {
          window.history.replaceState(null, "", `/ai-apps/${baseSlug}`);
        }
      };
      window.addEventListener("popstate", handleRouteChange);
      return () => window.removeEventListener("popstate", handleRouteChange);
    }
  }, [baseSlug]);

  return (
    <div>
      <div className="mb-4 relative">
        <Image
          width={500}
          height={500}
          src={currentImage}
          alt="Selected Image"
          className="h-60 lg:h-96 object-cover rounded mr-3 mb-3 w-full"
          priority // ✅ Only first image gets priority
          unoptimized={false}
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              className="absolute top-1/2 left-2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 transition-colors"
              onClick={handlePreviousImage}
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="absolute top-1/2 right-2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 transition-colors"
              onClick={handleNextImage}
              aria-label="Next Image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex overflow-x-scroll whitespace-nowrap space-x-4 mb-4 no-scrollbar">
          {images.map((url, i) => (
            <div key={i}>
              <Image
                width={120}
                height={120}
                src={getImageUrl(url, i)}
                alt={`Thumbnail ${i + 1}`}
                className={`object-cover min-w-36 h-28 cursor-pointer ${
                  i === currentImageIndex ? "border-2 border-indigo-500" : ""
                }`}
                onClick={(e) => handleImageClick(i, e)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
