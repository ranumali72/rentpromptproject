"use client";

import { ReactNode, useRef, useState, useEffect, useCallback } from "react";

interface HorizontalScrollContainerProps {
  children: ReactNode;
  className?: string;
  cardWidth?: number;
  gap?: number;
  showGradients?: boolean;
  autoScroll?: boolean;
  autoScrollSpeed?: number;
  pauseOnHover?: boolean;
  infiniteScroll?: boolean;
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
}: HorizontalScrollContainerProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);
  // Width of one full set of cards — measured from the DOM
  const setWidth = useRef(0);

  // ── Init: position scroll at the middle (original) set ───────────────
  useEffect(() => {
    if (!infiniteScroll) return;
    const el = scrollRef.current;
    if (!el) return;
    // One RAF so the browser has laid out the triple content
    const raf = requestAnimationFrame(() => {
      setWidth.current = el.scrollWidth / 3;
      el.scrollLeft = setWidth.current;
    });
    return () => cancelAnimationFrame(raf);
  }, [infiniteScroll, children]);

  // ── Scroll handler: silent boundary jump + gradient state ────────────
  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    if (infiniteScroll && setWidth.current > 0) {
      const sw = setWidth.current;
      // Entered right clone → jump back to same visual in middle set
      if (el.scrollLeft >= sw * 2) {
        el.scrollLeft -= sw;
        return;
      }
      // Reached left edge (left clone) → jump to card-1 of middle set
      if (el.scrollLeft <= 0) {
        el.scrollLeft = sw;
        return;
      }
    }

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setShowLeft(scrollLeft > 5);
    setShowRight(scrollLeft < scrollWidth - clientWidth - 5);
  }, [infiniteScroll]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  // ── Auto-scroll: increment scrollLeft each RAF frame ─────────────────
  // Direct scrollLeft mutation is always instant (unaffected by CSS scroll-behavior),
  // so the silent jump and auto-scroll are jerk-free.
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
    <div className={`relative ${className}`}>
      <div className="relative">
        {showGradients && (
          <>
            <div
              className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-card/20 to-transparent pointer-events-none z-10 transition-opacity duration-200 ${
                showLeft ? "opacity-100" : "opacity-0"
              }`}
            />
            <div
              className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-card/20 to-transparent pointer-events-none z-10 transition-opacity duration-200 ${
                showRight ? "opacity-100" : "opacity-0"
              }`}
            />
          </>
        )}

        {/*
         * overflow-x-auto lets users drag/swipe manually.
         * scrollBehavior: 'auto' keeps direct scrollLeft assignments instant
         * so silent jumps are seamless. scrollBy({ behavior:'smooth' }) still
         * works for any button-driven scrolls because the method option wins.
         */}
        <div
          ref={scrollRef}
          className="overflow-x-auto scrollbar-hide py-2"
          onMouseEnter={() => pauseOnHover && setIsPaused(true)}
          onMouseLeave={() => pauseOnHover && setIsPaused(false)}
          onTouchStart={() => pauseOnHover && setIsPaused(true)}
          onTouchEnd={() => pauseOnHover && setIsPaused(false)}
          style={{
            scrollBehavior: "auto",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <div className="flex" style={{ gap: `${gap}px` }}>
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
      `}</style>
    </div>
  );
};

export default HorizontalScrollContainer;
