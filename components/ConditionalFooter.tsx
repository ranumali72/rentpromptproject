"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";
import { isFullViewportRoute } from "@/lib/fullViewportRoutes";

export default function ConditionalFooter() {
  const pathname = usePathname();

  // Hide footer on academy, checkout, and game pages (they have their own footers)
  const isHiddenPage =
    pathname?.startsWith("/ai-academy") ||
    pathname?.startsWith("/sign-in") ||
    pathname?.startsWith("/sign-up") ||
    pathname?.startsWith("/forgot-password") ||
    pathname?.startsWith("/reset-password") ||
    pathname?.startsWith("/verify-email") ||
    pathname?.startsWith("/checkout/course") ||
    pathname?.startsWith("/checkout/workshop") ||
    pathname?.startsWith("/thank-you/course-success") ||
    pathname?.startsWith("/thank-you/workshop-success") ||
    pathname?.startsWith("/thank-you/course-coming-soon") ||
    pathname?.startsWith("/thank-you/brochure-download") ||
    pathname?.startsWith("/ai-game") ||
    pathname?.startsWith("/ai-games") ||
    pathname?.startsWith("/business") ||
    pathname?.startsWith("/aboutus") ||
    // Full-viewport routes size themselves to the viewport; a footer below them
    // is unreachable without making the whole body scroll.
    isFullViewportRoute(pathname);

  if (isHiddenPage) return null;

  return <Footer />;
}
