"use client";

import { useEffect, useState, useCallback, useRef } from "react";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

interface BlogTableOfContentsProps {
  headings: TocHeading[];
  /** id of the element whose bottom the TOC should never travel past
   *  (so it stops where the blog content ends, not at the footer). */
  boundaryId?: string;
}

// Distance (px) from the top of the viewport where the TOC parks while sticky.
const TOP_OFFSET = 72; // clears the fixed header (~64px) with a small gap

const BlogTableOfContents = ({
  headings,
  boundaryId,
}: BlogTableOfContentsProps) => {
  const [activeId, setActiveId] = useState<string>("");
  // The placeholder reserves the column space; the panel is positioned over it.
  const placeholderRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    position: "static",
  });

  // Position the panel: follow the scroll (fixed) until the blog content ends,
  // then pin it to the bottom of the content so it never overlaps the footer.
  const updatePosition = useCallback(() => {
    const placeholder = placeholderRef.current;
    const panel = panelRef.current;
    if (!placeholder || !panel) return;

    // Only run the sticky logic on desktop where the column is shown.
    if (window.innerWidth < 1024) {
      setStyle({ position: "static" });
      return;
    }

    const boundary = boundaryId
      ? document.getElementById(boundaryId)
      : placeholder.parentElement;
    if (!boundary) return;

    const placeholderRect = placeholder.getBoundingClientRect();
    const boundaryRect = boundary.getBoundingClientRect();
    const panelHeight = panel.offsetHeight;

    // Where the panel would naturally sit (top of its column) in document space.
    const columnTop = placeholderRect.top + window.scrollY;
    // Bottom of the blog content in document space.
    const boundaryBottom = boundaryRect.bottom + window.scrollY;
    // The furthest-down document position the panel's top may reach so its
    // bottom aligns with the end of the blog content.
    const maxTop = boundaryBottom - panelHeight;
    // Where the panel's top wants to be while sticky (in document space).
    const desiredTop = window.scrollY + TOP_OFFSET;

    const left = placeholderRect.left;
    const width = placeholderRect.width;

    if (desiredTop <= columnTop) {
      // Above the column — sit naturally in flow.
      setStyle({ position: "static" });
    } else if (desiredTop >= maxTop) {
      // Reached the end of the blog — pin to the bottom of the content.
      setStyle({
        position: "absolute",
        top: maxTop - columnTop,
        left: 0,
        width,
      });
    } else {
      // In between — follow the scroll.
      setStyle({
        position: "fixed",
        top: TOP_OFFSET,
        left,
        width,
        zIndex: 20,
      });
    }
  }, [boundaryId]);

  useEffect(() => {
    if (headings.length === 0) return;
    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);
    // Recalculate once layout/images settle.
    const t = setTimeout(updatePosition, 200);
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, [updatePosition, headings]);

  // Track the active heading.
  const handleScroll = useCallback(() => {
    if (headings.length === 0) return;
    const scrollY = window.scrollY + 120;
    let current = headings[0].id;
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el && el.offsetTop <= scrollY) {
        current = h.id;
      }
    }
    setActiveId(current);
  }, [headings]);

  useEffect(() => {
    if (headings.length === 0) return;
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll, headings]);

  if (headings.length === 0) return null;

  return (
    // Relative wrapper lets us absolutely-pin the panel to the column bottom.
    <div ref={placeholderRef} className="relative w-full">
      <div
        ref={panelRef}
        style={style}
        className="rounded-2xl border border-border p-5 max-h-[calc(100vh-5rem)] overflow-y-auto no-scrollbar"
      >
        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
          Table of Contents
        </h2>
        <nav aria-label="Table of contents">
          <ul className="space-y-0.5">
            {headings.map((h) => {
              const isActive = activeId === h.id;
              const isSubheading = h.level >= 3;
              const indent = Math.max(0, h.level - 2) * 14;
              return (
                <li
                  key={h.id}
                  style={{ paddingLeft: `${indent}px` }}
                  className={isSubheading ? "border-l border-border ml-2" : ""}
                >
                  <a
                    href={`#${h.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(h.id);
                      if (el) {
                        const top =
                          el.getBoundingClientRect().top + window.scrollY - 100;
                        window.scrollTo({ top, behavior: "smooth" });
                      }
                      setActiveId(h.id);
                    }}
                    className={`block px-2 py-1 text-sm leading-snug transition-colors duration-200 line-clamp-2 rounded-md
                      ${isSubheading ? "font-normal" : "font-medium"}
                      ${
                        isActive
                          ? isSubheading
                            ? "text-foreground/80 bg-accent/30"
                            : "text-foreground bg-accent/40"
                          : isSubheading
                          ? "text-muted-foreground hover:text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {h.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default BlogTableOfContents;
