"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./page.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";

export type DynamicSquareBackgroundProps = {
  buttonHref: string;
  buttonHref1: string;
  buttonText: string;
  buttonText1: string;
  description: string;
  tag: string;
  title: string;
  image: string;
  image1: string;
  className?: string;
};

export const DynamicSquareBackground = dynamic<DynamicSquareBackgroundProps>(
  () => import("@/components/landingWiget"),
  { ssr: false }
);
