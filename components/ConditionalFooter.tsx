'use client';

import { usePathname } from 'next/navigation';
import Footer from '@/components/Footer';

export default function ConditionalFooter() {
  const pathname = usePathname();
  
  // Hide footer on academy pages, checkout pages, and success pages (they have their own AcademyFooter)
  if (pathname?.startsWith('/ai-academy') || 
      pathname?.startsWith('/checkout/course') || 
      pathname?.startsWith('/checkout/workshop') ||
      pathname?.startsWith('/thank-you/course-success') || 
      pathname?.startsWith('/thank-you/workshop-success')) {
    return null;
  }
  
  return <Footer />;
}
