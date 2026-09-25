"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./page.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";

export const Steps = dynamic(() => import("@/components/home/Steps"), { ssr: false });

export const RappReel = dynamic(() => import("@/components/Rappreel"), { ssr: false });

export const ProductReel = dynamic(() => import("@/components/ProductReel"), { ssr: false });

export const ProblemSection = dynamic(() => import("@/components/home/ProblemSection"), { ssr: false });

export const FloatingIconsSection = dynamic(() => import("@/components/home/providers"), { ssr: false });

export const FixesSection = dynamic(() => import("@/components/home/FixesSection"), { ssr: false });

export const DiffPeople = dynamic(() => import("@/components/home/DiffPeople"), { ssr: false });

export const UnfairAdvantageSection = dynamic(() => import("@/components/home/UnfairAdvantageSection"), { ssr: false });

export const Counter = dynamic(() => import("@/components/main/counter"), { ssr: false });

export const Cta = dynamic(() => import("@/components/home/Cta"), { ssr: false });
