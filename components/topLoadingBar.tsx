"use client";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import NProgress from "nprogress";
import "../app/globals.css";

NProgress.configure({ showSpinner: false, trickleSpeed: 200 });

const isBusinessRoute = (path: string | null | undefined) => {
  if (!path) return false;
  const cleanPath = path.split('?')[0].split('#')[0];
  return (
    cleanPath === "/business" ||
    cleanPath.startsWith("/business/") ||
    cleanPath === "business" ||
    cleanPath.startsWith("business/")
  );
};

const TopLoadingBar = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoad = useRef(true);
  const isNavigating = useRef(false);

  useEffect(() => {
    // Skip on initial page load
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    if (isBusinessRoute(pathname)) {
      NProgress.done();
      isNavigating.current = false;
      return;
    }

    // Only complete if we were actually navigating
    if (isNavigating.current) {
      // Clear old timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Complete the progress bar when route changes
      timeoutRef.current = setTimeout(() => {
        NProgress.done();
        isNavigating.current = false;
      }, 100);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      if (target && target.closest("[data-nprogress-disable]")) return;
      // Find if the clicked element or its parent is a link
      const link = target.closest("a[href]") as HTMLAnchorElement;

      if (!link) return;

      const href = link.getAttribute("href");
      if (!href) return;

      // Skip external links
      if (href.startsWith("http") || href.startsWith("//")) return;

      // Skip hash links
      if (href.startsWith("#")) return;

      // Skip mailto, tel, etc.
      if (href.includes(":") && !href.startsWith("/")) return;

      // Skip if it's a business route
      if (isBusinessRoute(href)) return;

      // Skip if it's the same page (including search params)
      const currentPath = window.location.pathname + window.location.search;
      if (href === currentPath || href === window.location.pathname) return;

      // Skip if modifier keys are pressed (ctrl, cmd, shift - for new tab/window)
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

      // Skip if target="_blank" or similar
      const target_attr = link.getAttribute("target");
      if (target_attr && target_attr !== "_self") return;

      // Skip if it's a right click or middle click
      if (e.button !== 0) return;

      // Start the progress bar immediately
      isNavigating.current = true;
      NProgress.set(0);
      NProgress.start();
    };

    // Use capture phase to intercept before Next.js Link handlers
    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      NProgress.done();
    };
  }, []);

  return null;
};

export default TopLoadingBar;
