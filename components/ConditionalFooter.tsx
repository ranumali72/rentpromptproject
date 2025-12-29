'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Footer from '@/components/Footer';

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



  //  // Hide footer on academy pages, checkout pages, success pages, and text generation page
  const isHiddenPage = pathname?.startsWith('/ai-academy') ||
    pathname?.startsWith('/checkout/course') ||
    pathname?.startsWith('/checkout/workshop') ||
    pathname?.startsWith('/thank-you/course-success') ||
    pathname?.startsWith('/thank-you/workshop-success') ||
    pathname?.startsWith('/generate/text');

  if (isHiddenPage) {
    return null;
  }

  if (!showFooter) {
    return null;
  }

  return <Footer />;
}
