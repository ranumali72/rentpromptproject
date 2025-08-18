"use client";

import { ReactNode, useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HorizontalScrollContainerProps {
  children: ReactNode;
  className?: string;
  cardWidth?: number; // Width of each card in pixels
  gap?: number; // Gap between cards in pixels
  showGradients?: boolean; // Show fade gradients on hover
  autoScroll?: boolean; // Enable continuous marquee-style auto scroll
  autoScrollSpeed?: number; // Pixels per frame at ~60fps
  pauseOnHover?: boolean; // Pause auto scroll on hover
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
}: HorizontalScrollContainerProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [sidePadding, setSidePadding] = useState(0);

  // Calculate scroll amount - scroll by 3 cards at a time for better UX
  const scrollAmount = (cardWidth + gap) * 3;

  const computeSidePadding = () => {
    if (scrollContainerRef.current) {
      const containerWidth = scrollContainerRef.current.clientWidth;
      // Estimate how many cards fit. If 1 or less, center the card; otherwise, no side padding.
      const visibleCount = Math.floor((containerWidth + gap) / (cardWidth + gap));
      const pad = visibleCount <= 1 ? Math.max((containerWidth - cardWidth) / 2, 0) : 0;
      setSidePadding(pad);
    }
  };

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;

      setShowLeftArrow(scrollLeft > 5); // Small threshold to avoid flickering
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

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
    if (scrollContainer) {
      computeSidePadding();
      checkScrollButtons();
      scrollContainer.addEventListener("scroll", checkScrollButtons);

      // Check on resize and recompute padding
      const handleResize = () => {
        setTimeout(() => {
          computeSidePadding();
          checkScrollButtons();
        }, 100);
      };
      window.addEventListener("resize", handleResize);

      return () => {
        scrollContainer.removeEventListener("scroll", checkScrollButtons);
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [children, cardWidth, gap]);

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
    <div className={`relative ${className}`}>
      {/* Navigation Header */}
      <div className="flex items-center justify-end mb-3">
        {/* Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={scrollLeft}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border transition-all duration-200
              ${showLeftArrow
                ? 'bg-secondary hover:bg-secondary/80 border-border text-secondary-foreground hover:border-primary/50 cursor-pointer'
                : 'bg-muted/30 border-border/30 text-muted-foreground/50 cursor-not-allowed'
              }`}
            disabled={!showLeftArrow}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={scrollRight}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border transition-all duration-200
              ${showRightArrow
                ? 'bg-secondary hover:bg-secondary/80 border-border text-secondary-foreground hover:border-primary/50 cursor-pointer'
                : 'bg-muted/30 border-border/30 text-muted-foreground/50 cursor-not-allowed'
              }`}
            disabled={!showRightArrow}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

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

        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto scrollbar-hide py-2 scroll-smooth horizontal-scroll-container"
          onMouseEnter={() => pauseOnHover && setIsPaused(true)}
          onMouseLeave={() => pauseOnHover && setIsPaused(false)}
          style={{
            paddingLeft: sidePadding,
            paddingRight: sidePadding,
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          <div
            ref={contentRef}
            className="flex will-change-transform"
            style={{ gap: `${gap}px` }}
          >
            {children}
            {autoScroll ? children : null}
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