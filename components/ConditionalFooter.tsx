'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Footer from '@/components/Footer';

export default function ConditionalFooter() {
  const pathname = usePathname();
  const [showFooter, setShowFooter] = useState(false);
  
  // Hide footer on academy pages, checkout pages, and success pages (they have their own AcademyFooter)
  if (pathname?.startsWith('/ai-academy') || 
      pathname?.startsWith('/checkout/course') || 
      pathname?.startsWith('/checkout/workshop') ||
      pathname?.startsWith('/thank-you/course-success') || 
      pathname?.startsWith('/thank-you/workshop-success')) {
    return null;
  }

  // Delay footer rendering to prevent it from showing before content loads
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFooter(true);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [pathname]);
  
  if (!showFooter) return null;
  
  return <Footer />;
}
