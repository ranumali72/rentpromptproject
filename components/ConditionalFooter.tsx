"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Footer from "@/components/Footer";

export default function ConditionalFooter() {
  const pathname = usePathname();
  const [showFooter, setShowFooter] = useState(false);

  // Delay footer rendering
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFooter(true);
    }, 500);

    return () => clearTimeout(timer);
  }, [pathname]);

  //  // Hide footer on academy pages, checkout pages, and success pages (they have their own AcademyFooter)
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
    pathname?.startsWith("/ai-games");

  if (isHiddenPage) {
    return null;
  }

  if (!showFooter) {
    return null;
  }

  return <Footer />;
}
