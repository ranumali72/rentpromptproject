"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./page.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";

export const BlogList = dynamic(() => import("@/components/ui/dashboard/blogslist"), {
  ssr: false, // If component doesn't need SSR
});
