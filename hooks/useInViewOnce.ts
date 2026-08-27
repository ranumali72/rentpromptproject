"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Returns true once `ref`'s element has come within `rootMargin` of the viewport,
 * and stays true from then on.
 *
 * Used to defer data fetching for below-the-fold sections until the user is
 * actually approaching them. Latching to true (rather than tracking visibility)
 * is deliberate: scrolling back and forth must not re-trigger the fetch.
 *
 * `rootMargin` defaults to a generous 400px so the request starts before the
 * section scrolls into view — the data is normally already there by the time it
 * is on screen, so this costs no perceived latency.
 *
 * Falls back to true when IntersectionObserver is unavailable, so the content
 * always loads rather than silently never appearing.
 */
export function useInViewOnce(
  ref: RefObject<Element | null>,
  { rootMargin = "400px" }: { rootMargin?: string } = {}
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView) return;

    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, inView]);

  return inView;
}
