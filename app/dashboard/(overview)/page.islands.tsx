"use client";

// next/dynamic with `ssr: false` must be declared in a Client Component since
// Next 15. These used to live in ./page.tsx (a Server Component), which Next 14
// allowed; moved here unchanged, so they still render only in the browser.
import dynamic from "next/dynamic";
import { TopHeaderSkeleton, GettingStartedCardSkeleton, InventorySkeleton, EarningsCardsSkeleton } from "@/components/ui/dashboard/skeletons";

export const TopHeader = dynamic(() => import("@/components/ui/topheader"), {
  ssr: false,
  loading: () => <TopHeaderSkeleton />,
});

export const EarningCard = dynamic(() => import("@/components/ui/earingcard"), {
  ssr: false,
  loading: () => (
    <div className="mt-5 md:mt-16 bg-gray-400 p-8 py-16 rounded animate-pulse"></div>
  ),
});

export const DashboardCard = dynamic(
  () =>
    import("@/components/ui/dashboardcard").then((mod) => mod.DashboardCard),
  {
    ssr: false,
    loading: () => <GettingStartedCardSkeleton />,
  }
);

export const DataCardsWrapper = dynamic(
  () => import("@/components/ui/dashboard/datatable"),
  {
    ssr: false,
    loading: () => <InventorySkeleton />,
  }
);

export const EarningsCards = dynamic(
  () => import("@/components/ui/dashboard/EarningsCards"),
  { ssr: false, loading: () => <EarningsCardsSkeleton /> }
);

export const ReferralBanner = dynamic(
  () => import("@/components/ui/dashboard/ReferralBanner"),
  { ssr: false }
);
