"use client";

import { useLayoutEffect } from "react";

// Back/forward navigations keep the browser's own scroll restoration.
let lastPopstateAt = 0;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    lastPopstateAt = Date.now();
  });
}

/**
 * Rendered next to every route `loading.tsx` skeleton.
 *
 * Next.js scrolls a new page to the top when the page itself mounts — not when its
 * loading skeleton does. So while the skeleton was on screen the viewport kept the
 * previous page's scroll offset: coming from far down a long page you looked at the
 * area below the skeleton (the footer) until the content arrived, and only then jumped
 * to the top. This moves that jump to the moment the skeleton appears, before it paints.
 *
 * Only for route loading.tsx files: those mount exclusively when navigating to a
 * different page. Do not put it in skeletons that are also used inside a page (a
 * section's Suspense fallback), where jumping to the top would be wrong.
 */
export default function ScrollToTopOnMount() {
  useLayoutEffect(() => {
    if (Date.now() - lastPopstateAt < 1000) return;
    if (window.location.hash) return;
    if (window.scrollY > 0) {
      // "instant": <html> has scroll-behavior: smooth, which would otherwise animate this.
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);
  return null;
}
