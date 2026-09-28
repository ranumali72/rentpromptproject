"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./page.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";

export const VideoReelCarousel = dynamic(() => import("@/components/academy/VideoReelCarousel"), { ssr: false });

export const TestimonialsSection = dynamic(() => import("@/components/academy/testimonials"), { ssr: false });
