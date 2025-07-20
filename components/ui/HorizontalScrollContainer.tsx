"use client";

import { ReactNode, useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HorizontalScrollContainerProps {
  children: ReactNode;
  className?: string;
  cardWidth?: number; // Width of each card in pixels
  gap?: number; // Gap between cards in pixels
  showGradients?: boolean; // Show fade gradients on hover
}

const HorizontalScrollContainer = ({
  children,
  className = "",
  cardWidth = 280,
  gap = 16,
  showGradients = true,
}: HorizontalScrollContainerProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  // Calculate scroll amount - scroll by 3 cards at a time for better UX
  const scrollAmount = (cardWidth + gap) * 3;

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
      checkScrollButtons();
      scrollContainer.addEventListener("scroll", checkScrollButtons);
      
      // Check on resize
      const handleResize = () => {
        setTimeout(checkScrollButtons, 100);
      };
      window.addEventListener("resize", handleResize);

      return () => {
        scrollContainer.removeEventListener("scroll", checkScrollButtons);
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [children]);

  return (
    <div className={`relative ${className}`}>
      {/* Navigation Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary"></div>
          <span className="text-sm font-medium text-muted-foreground">Scroll to explore</span>
        </div>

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
          className="flex overflow-x-auto scrollbar-hide py-3 px-1 scroll-smooth horizontal-scroll-container"
          style={{
            gap: `${gap}px`,
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {children}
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