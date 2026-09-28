"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./page.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";

export const BountyList = dynamic(() => import('@/components/bountysteps/bountylist'), {
  ssr: false,
  loading: () => (
    <div className="space-y-4 mt-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-dash-foreground rounded-lg h-32 animate-pulse" />
      ))}
    </div>
  ),
})
