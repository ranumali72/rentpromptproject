import dynamic from "next/dynamic";
import { Each } from "@/components/each";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

// ── Loading skeletons — exact replicas of each section's real layout, so the UI
// doesn't shift when the real component swaps in (replaces "Loading..." text). ──
function TopHeaderSkeleton() {
  return (
    <div className="sticky top-0 z-40 m-3 md:m-4 md:top-4 flex flex-row items-center justify-between gap-2 rounded-xl p-2 px-3 sm:px-4 backdrop-blur-xl bg-muted-foreground/20 animate-pulse">
      <div className="h-4 w-28 rounded bg-muted-foreground/30" />
      <div className="h-8 w-24 rounded-full bg-muted-foreground/30" />
    </div>
  );
}

function GettingStartedCardSkeleton() {
  return (
    <div className="flex h-full w-full flex-row items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border))] bg-dash-foreground p-4 shadow-lg animate-pulse">
      <div className="w-full space-y-3">
        <div className="h-5 w-2/3 rounded bg-[hsl(var(--muted-foreground))]/25" />
        <div className="h-3 w-full rounded bg-[hsl(var(--muted-foreground))]/15" />
        <div className="h-3 w-4/5 rounded bg-[hsl(var(--muted-foreground))]/15" />
      </div>
      <div className="h-12 w-12 shrink-0 rounded-full bg-[hsl(var(--primary))]/20" />
    </div>
  );
}

function InventorySkeleton() {
  return (
    <div className="grid w-full grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="flex h-[110px] flex-col items-center justify-center gap-2 rounded-xl border bg-card p-4 text-center animate-pulse"
        >
          <div className="h-9 w-9 rounded-full bg-primary/10" />
          <div className="flex w-full flex-col items-center space-y-1">
            <div className="h-7 w-12 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
      ))}
    </div>
  );
}

const TopHeader = dynamic(() => import("@/components/ui/topheader"), {
  ssr: false,
  loading: () => <TopHeaderSkeleton />,
});

const EarningCard = dynamic(() => import("@/components/ui/earingcard"), {
  ssr: false,
  loading: () => (
    <div className="mt-5 md:mt-16 bg-gray-400 p-8 py-16 rounded animate-pulse"></div>
  ),
});

const DashboardCard = dynamic(
  () =>
    import("@/components/ui/dashboardcard").then((mod) => mod.DashboardCard),
  {
    ssr: false,
    loading: () => <GettingStartedCardSkeleton />,
  }
);

const DataCardsWrapper = dynamic(
  () => import("@/components/ui/dashboard/datatable"),
  {
    ssr: false,
    loading: () => <InventorySkeleton />,
  }
);

const CardData = [
  {
    title: "Create Product",
    description: "Easily create and manage your products.",
    Icon: "Speaker",
    href: "/dashboard/create/product",
    disabled: false,
  },
  {
    title: "Create Blog",
    description: "Share your thoughts by creating engaging blogs.",
    Icon: "Speaker",
    href: "/dashboard/create/blog",
    disabled: false,
  },
  {
    title: "Create AI Apps",
    description:
      "Create an AI App to generate anything from text, to image, to video.",
    Icon: "Speaker",
    href: "/dashboard/create/ai-app",
    disabled: false,
  },
  {
    title: "Create Bounty",
    description: "Set up bounties and reward users for contributions.",
    Icon: "Speaker",
    href: "/dashboard/bounty/create?mode=manual",
    disabled: false,
  },
];

export default async function Dashboard() {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  if (!response || !response.user) redirect("/sign-in");

  return <DashboardContent user={response.user} />;
}

function EarningsCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6">
      {["Balance", "Last 7 Days", "Last 28 Days", "Total Earnings"].map((title) => (
        <div
          key={title}
          className="rounded-lg p-4 bg-[hsl(var(--card))] w-full relative border border-[hsl(var(--border))]"
        >
          <div className="flex items-center space-x-1">
            <span className="text-[hsl(var(--muted-foreground))] font-medium">{title}</span>
          </div>
          <div className="flex items-center mt-2 gap-1">
            <div className="h-9 w-9 rounded-full bg-muted-foreground/20 animate-pulse" />
            <div className="h-7 w-16 bg-muted-foreground/20 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Hoisted to module scope. These two were previously created by calling dynamic()
// INSIDE DashboardContent's body, which mints a brand-new lazy component type on every
// render instead of once per module — defeating the chunk dedup/preload that the four
// dynamic() calls above already get.
const EarningsCards = dynamic(
  () => import("@/components/ui/dashboard/EarningsCards"),
  { ssr: false, loading: () => <EarningsCardsSkeleton /> }
);

const ReferralBanner = dynamic(
  () => import("@/components/ui/dashboard/ReferralBanner"),
  { ssr: false }
);

function DashboardContent({ user }: { user: any }) {
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <TopHeader user={user} title={"Dashboard"} />
      <div>
        <div>
          <div className="h-full px-4 py-2 md:px-6">
            <ReferralBanner />
            <EarningsCards user={user} />
          </div>
        </div>

        <div className="mt-10">
          <div className="h-full px-4 py-2 md:px-6">
            <h3 className="text-base md:text-3xl font-bold text-[hsl(var(--card-foreground))]">
              Getting Started
            </h3>
            <div className="grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6 mt-5">
              <Each
                of={CardData}
                render={(item, index) => {
                  const CardContent = (
                    <DashboardCard key={index} items={item} />
                  );

                  if (item.disabled) return CardContent;

                  if (item.href.startsWith("http")) {
                    return (
                      <a
                        key={index}
                        href={item.href}
                        target={item.target || "_blank"}
                        rel="noopener noreferrer"
                      >
                        {CardContent}
                      </a>
                    );
                  }

                  return (
                    <Link key={index} href={item.href} prefetch>
                      {CardContent}
                    </Link>
                  );
                }}
              />
            </div>
          </div>
        </div>

        <div className="py-4 px-4 md:px-6">
          <Suspense fallback={<InventorySkeleton />}>
            <DataCardsWrapper userId={user?.id} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
