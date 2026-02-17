import dynamic from "next/dynamic";
import { Each } from "@/components/each";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

const TopHeader = dynamic(() => import("@/components/ui/topheader"), {
  ssr: false,
  loading: () => <div className="text-white">Loading Header...</div>,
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
    loading: () => (
      <div className="bg-indigo-800 p-4 rounded">Loading Card...</div>
    ),
  }
);

const DataCardsWrapper = dynamic(
  () => import("@/components/ui/dashboard/datatable"),
  {
    ssr: false,
    loading: () => <div className="text-white">Loading Data Table...</div>,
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
    href: "https://rentprompts.ai/dashboard/ai-app/create/public",
    target: "_blank",
    disabled: false,
  },
  {
    title: "Create Bounty",
    description: "Set up bounties and reward users for contributions.",
    Icon: "Speaker",
    href: "https://rentprompts.ai/dashboard/bounty/create",
    target: "_blank",
    disabled: false,
  },
];

export default async function Dashboard() {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  if (!response || !response.user) redirect("/sign-in");

  return <DashboardContent user={response.user} />;
}

function DashboardContent({ user }: { user: any }) {
  // Import EarningsCards dynamically since it's a client component
  const EarningsCards = dynamic(
    () => import("@/components/ui/dashboard/EarningsCards"),
    {
      ssr: false,
      loading: () => (
        <div className="grid grid-cols-1 w-full md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-lg p-4 bg-[hsl(var(--card))] border border-[hsl(var(--border))] h-[88px] animate-pulse" />
          ))}
        </div>
      ),
    }
  );

const ReferralBanner = dynamic(
    () => import("@/components/ui/dashboard/ReferralBanner"),
    { ssr: false }
  );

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
          <Suspense
            fallback={<div className="text-white">Loading your content...</div>}
          >
            <DataCardsWrapper userId={user?.id} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
