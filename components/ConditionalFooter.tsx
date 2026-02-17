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

<<<<<<< HEAD


  //  // Hide footer on academy pages, checkout pages, success pages, and text generation page
  const isHiddenPage = pathname?.startsWith('/ai-academy') ||
    pathname?.startsWith('/checkout/course') ||
    pathname?.startsWith('/checkout/workshop') ||
    pathname?.startsWith('/thank-you/course-success') ||
    pathname?.startsWith('/thank-you/workshop-success') ||
    pathname?.startsWith('/generate/text');
=======
  //  // Hide footer on academy pages, checkout pages, and success pages (they have their own AcademyFooter)
  const isHiddenPage =
    pathname?.startsWith("/ai-academy") ||
    pathname?.startsWith("/checkout/course") ||
    pathname?.startsWith("/checkout/workshop") ||
    pathname?.startsWith("/thank-you/course-success") ||
    pathname?.startsWith("/thank-you/workshop-success") ||
    pathname?.startsWith("/thank-you/course-coming-soon") ||
    pathname?.startsWith("/thank-you/brochure-download");
>>>>>>> 11fe18a8521e25e4b1c85a25b6f1bf643e93a0b2

  if (isHiddenPage) {
    return null;
  }

  if (!showFooter) {
    return null;
  }

  return <Footer />;
}
