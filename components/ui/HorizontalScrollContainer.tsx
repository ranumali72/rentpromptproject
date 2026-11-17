"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

// Measure before the browser paints. useLayoutEffect would warn during SSR, and
// ProductReelExplore renders this on server-rendered routes, so fall back there.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface HorizontalScrollContainerProps {
  children: ReactNode;
  className?: string;
  cardWidth?: number; // Width of each card in pixels
  gap?: number; // Gap between cards in pixels
  mobileGap?: number; // Gap between cards in pixels below the sm breakpoint (defaults to gap)
  showGradients?: boolean; // Show fade gradients on hover
  autoScroll?: boolean; // Enable continuous marquee-style auto scroll
  autoScrollSpeed?: number; // Pixels per frame at ~60fps
  pauseOnHover?: boolean; // Pause auto scroll on hover
  infiniteScroll?: boolean;
  matchMarketplaceGridCardWidth?: boolean;
  showScrollButtons?: boolean;
  // Tailwind class(es) for the arrow buttons' vertical anchor point — override
  // when the card has content (e.g. title/description) below the media so the
  // default top-1/2 (centered on the whole card) doesn't sit off-center on the media.
  scrollButtonTopClass?: string;
}

const HorizontalScrollContainer = ({
  children,
  className = "",
  cardWidth = 300,
  gap = 16,
  mobileGap,
  showGradients = true,
  autoScroll = false,
  autoScrollSpeed = 0.8,
  pauseOnHover = true,
  infiniteScroll = false,
  matchMarketplaceGridCardWidth = false,
  showScrollButtons = false,
  scrollButtonTopClass = "top-1/2",
}: HorizontalScrollContainerProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [sidePadding, setSidePadding] = useState(0);
  const [trackWidth, setTrackWidth] = useState(0);

  // Calculate scroll amount - scroll by 3 cards at a time for better UX
  const activeCardWidth = cardWidth;
  const scrollAmount = (activeCardWidth + gap) * 3;

  const computeSidePadding = useCallback(() => {
    if (scrollRef.current) {
      const containerWidth = scrollRef.current.clientWidth;
      setTrackWidth(containerWidth);

      if (matchMarketplaceGridCardWidth) {
        setSidePadding(0);
        return;
      }

      // Always add some padding to ensure first card is fully visible
      const visibleCount = Math.floor((containerWidth + gap) / (cardWidth + gap));
      const pad =
        visibleCount <= 1 ? Math.max((containerWidth - cardWidth) / 2, 16) : 16;
      setSidePadding(pad);
    }
  }, [cardWidth, gap, matchMarketplaceGridCardWidth]);

  const checkScrollButtons = useCallback(() => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;

      setShowLeftArrow(scrollLeft > 5); // Small threshold to avoid flickering
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 5);
    }
  }, []);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  useIsomorphicLayoutEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    computeSidePadding();
    checkScrollButtons();
    scrollContainer.addEventListener("scroll", checkScrollButtons);

    const handleResize = () => {
      computeSidePadding();
      checkScrollButtons();
    };
    window.addEventListener("resize", handleResize);

    const resizeObserver = new ResizeObserver(() => {
      computeSidePadding();
      checkScrollButtons();
    });
    resizeObserver.observe(scrollContainer);

    return () => {
      scrollContainer.removeEventListener("scroll", checkScrollButtons);
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
    };
  }, [children, checkScrollButtons, computeSidePadding]);

  // Continuous marquee-style auto-scroll using transform for smoothness
  useEffect(() => {
    if (!autoScroll) return;
    const el = scrollRef.current;
    if (!el) return;

    let raf = 0;
    const tick = () => {
      if (!(pauseOnHover && isPaused)) {
        el.scrollLeft += autoScrollSpeed;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoScroll, autoScrollSpeed, pauseOnHover, isPaused]);

  return (
    <div className={`group relative ${className}`}>


      {/* Scrollable Container with Gradients */}
      <div className="relative">
        {showGradients && (
          <>
            <div
              className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-card/20 to-transparent pointer-events-none z-10 transition-opacity duration-200 ${
                showLeftArrow ? "opacity-100" : "opacity-0"
              }`}
            />
            <div
              className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-card/20 to-transparent pointer-events-none z-10 transition-opacity duration-200 ${
                showRightArrow ? "opacity-100" : "opacity-0"
              }`}
            />
          </>
        )}

        {showScrollButtons && (
          <>
            <button
              type="button"
              onClick={scrollLeft}
              aria-label="Scroll left"
              className={`absolute left-2 ${scrollButtonTopClass} z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/45 p-2 text-white/90 backdrop-blur-md transition-all duration-200 md:flex ${
                showLeftArrow
                  ? "pointer-events-auto opacity-0 shadow-[0_0_18px_rgba(0,0,0,0.25)] group-hover:opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={scrollRight}
              aria-label="Scroll right"
              className={`absolute right-2 ${scrollButtonTopClass} z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/45 p-2 text-white/90 backdrop-blur-md transition-all duration-200 md:flex ${
                showRightArrow
                  ? "pointer-events-auto opacity-0 shadow-[0_0_18px_rgba(0,0,0,0.25)] group-hover:opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Scrollable Container */}
        <div
          ref={scrollRef}
          className="overflow-x-auto scrollbar-hide py-2"
          onMouseEnter={() => pauseOnHover && setIsPaused(true)}
          onMouseLeave={() => pauseOnHover && setIsPaused(false)}
          onTouchStart={() => pauseOnHover && setIsPaused(true)}
          onTouchEnd={() => pauseOnHover && setIsPaused(false)}
          style={{
            paddingLeft: sidePadding,
            paddingRight: sidePadding,
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
            // NEVER emit 0px here. The card classes size themselves with
            // max-w-[calc((var(--marketplace-track-width) - 0.75rem)/2)]; at 0px that
            // calc goes negative and max-width clamps every card to zero width, so the
            // whole row collapsed into thin vertical slivers on the first paint (most
            // visible during the skeleton phase, before data arrives). 100% is a valid
            // stand-in until the real measurement lands one tick later.
            ["--marketplace-track-width" as string]:
              trackWidth > 0 ? `${trackWidth}px` : "100%",
          }}
        >
          <div
            ref={contentRef}
            className="flex explore-track"
            style={{
              ["--track-gap" as string]: `${mobileGap ?? gap}px`,
              ["--track-gap-sm" as string]: `${gap}px`,
            }}
          >
            {/*
             * display:contents wrappers are invisible to flex layout so the gap
             * applies uniformly across all three sets. Each wrapper also scopes
             * React key uniqueness, preventing duplicate-key warnings when the
             * same children array is rendered three times.
             */}
            {infiniteScroll && (
              <div style={{ display: "contents" }}>{children}</div>
            )}
            <div style={{ display: "contents" }}>{children}</div>
            {infiniteScroll && (
              <div style={{ display: "contents" }}>{children}</div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .explore-track {
          gap: var(--track-gap);
        }
        @media (min-width: 640px) {
          .explore-track {
            gap: var(--track-gap-sm);
          }
        }
      `}</style>
    </div>
  );
};

export default HorizontalScrollContainer;
