"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";

interface HorizontalScrollContainerProps {
  children: ReactNode;
  className?: string;
  cardWidth?: number; // Width of each card in pixels
  gap?: number; // Gap between cards in pixels
  showGradients?: boolean; // Show fade gradients on hover
  autoScroll?: boolean; // Enable continuous marquee-style auto scroll
  autoScrollSpeed?: number; // Pixels per frame at ~60fps
  pauseOnHover?: boolean; // Pause auto scroll on hover
  infiniteScroll?: boolean;
  matchMarketplaceGridCardWidth?: boolean;
  showScrollButtons?: boolean;
}

const HorizontalScrollContainer = ({
  children,
  className = "",
  cardWidth = 300,
  gap = 16,
  showGradients = true,
  autoScroll = false,
  autoScrollSpeed = 0.8,
  pauseOnHover = true,
  infiniteScroll = false,
  matchMarketplaceGridCardWidth = false,
  showScrollButtons = false,
}: HorizontalScrollContainerProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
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
    if (scrollContainerRef.current) {
      const containerWidth = scrollContainerRef.current.clientWidth;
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
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;

      setShowLeftArrow(scrollLeft > 5); // Small threshold to avoid flickering
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 5);
    }
  }, []);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    const contentContainer = contentRef.current;

    if (scrollContainer && contentContainer) {
      computeSidePadding();
      checkScrollButtons();
      scrollContainer.addEventListener("scroll", checkScrollButtons);

      // Check on window resize
      const handleResize = () => {
        computeSidePadding();
        checkScrollButtons();
      };
      window.addEventListener("resize", handleResize);

      // Observe content size changes (e.g. async data loading replacing skeletons)
      const resizeObserver = new ResizeObserver(() => {
        computeSidePadding();
        checkScrollButtons();
      });
      resizeObserver.observe(contentContainer);
      resizeObserver.observe(scrollContainer);

      return () => {
        scrollContainer.removeEventListener("scroll", checkScrollButtons);
        window.removeEventListener("resize", handleResize);
        resizeObserver.disconnect();
      };
    }
  }, [children, checkScrollButtons, computeSidePadding]);

  // Continuous marquee-style auto-scroll using transform for smoothness
  useEffect(() => {
    if (!autoScroll) return;
    const scroller = contentRef.current;
    if (!scroller) return;

    let raf = 0;
    let x = 0;

    const tick = () => {
      if (!(pauseOnHover && isPaused)) {
        const firstSetWidth = scroller.scrollWidth / 2 || 1; // recalc each frame; avoid 0
        x -= autoScrollSpeed;
        if (Math.abs(x) >= firstSetWidth) x = 0;
        scroller.style.transform = `translateX(${x}px)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoScroll, autoScrollSpeed, pauseOnHover, isPaused, children]);



  return (
    <div className={`group relative ${className}`}>


      {/* Scrollable Container with Gradients */}
      <div className="relative">
        {/* Fade Gradients */}
        {showGradients && (
          <>
            <div
              className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-card/20 to-transparent pointer-events-none z-10 transition-opacity duration-200 ${
                showLeftArrow ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-card/20 to-transparent pointer-events-none z-10 transition-opacity duration-200 ${
                showRightArrow ? 'opacity-100' : 'opacity-0'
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
              className={`absolute left-2 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/45 p-2 text-white/90 backdrop-blur-md transition-all duration-200 md:flex ${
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
              className={`absolute right-2 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/45 p-2 text-white/90 backdrop-blur-md transition-all duration-200 md:flex ${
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
          ref={scrollContainerRef}
          className="overflow-x-auto scrollbar-hide py-2 scroll-smooth horizontal-scroll-container"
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
            ["--marketplace-track-width" as string]: `${trackWidth || 0}px`,
          }}
        >
          <div
            ref={contentRef}
            className="flex will-change-transform"
            style={{ gap: `${gap}px` }}
          >
            {children}
             {infiniteScroll && children}
          </div>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default HorizontalScrollContainer;
