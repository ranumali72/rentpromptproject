"use client";

import { useEffect, useState, useCallback, useRef } from "react";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

interface BlogTableOfContentsProps {
  headings: TocHeading[];
}

const BlogTableOfContents = ({ headings }: BlogTableOfContentsProps) => {
  const [activeId, setActiveId] = useState<string>("");
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [fixedStyle, setFixedStyle] = useState<React.CSSProperties>({
    position: "fixed",
    top: 96,
    right: 16,
    width: 280,
    zIndex: 30,
  });
  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  // Calculate fixed position from the placeholder's bounding rect
  const updatePosition = useCallback(() => {
    if (!placeholderRef.current) return;
    const rect = placeholderRef.current.getBoundingClientRect();
    const left = rect.left + window.scrollX;
    setIsDesktop(window.innerWidth >= 1024);
    setFixedStyle({
      position: "fixed",
      top: 160,
      left: left,
      width: rect.width,
      zIndex: 30,
    });
  }, []);

  useEffect(() => {
    setMounted(true);
    setIsDesktop(window.innerWidth >= 1024);
    // Small delay to let layout settle
    const t = setTimeout(updatePosition, 100);
    window.addEventListener("resize", updatePosition);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", updatePosition);
    };
  }, [updatePosition]);

  // Track active heading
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

  const panel = (
    <div className="rounded-2xl border border-border bg-card/60 p-5 shadow-sm max-h-[80vh] overflow-y-auto">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Table of Contents
      </h2>
      <nav aria-label="Table of contents">
        <ul className="space-y-1">
          {headings.map((h) => {
            const isActive = activeId === h.id;
            const indent = (h.level - 1) * 12;
            return (
              <li key={h.id} style={{ paddingLeft: `${indent}px` }}>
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
                  className={`block text-sm py-1 px-2 rounded-md transition-all duration-200 leading-snug ${
                    isActive
                      ? "text-primary font-medium bg-primary/10 border-l-2 border-primary pl-3"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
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
  );

  return (
    <>
      {/* Placeholder keeps the aside column width reserved in the layout */}
      <div ref={placeholderRef} className="w-full mt-10 invisible">
        {panel}
      </div>

      {/* Fixed panel — only on desktop, always visible on screen */}
      {mounted && isDesktop && (
        <div style={fixedStyle}>
          {panel}
        </div>
      )}
    </>
  );
};

export default BlogTableOfContents;
