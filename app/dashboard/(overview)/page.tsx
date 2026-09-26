import { Each } from "@/components/each";
import { cookies } from "next/headers";
import { getServerSideUser, getUnverifiedUserIdFromCookie } from "@/lib/payload-utils";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import {
  TopHeaderSkeleton,
  GettingStartedCardSkeleton,
  InventorySkeleton,
  EarningsCardsSkeleton,
} from "@/components/ui/dashboard/skeletons";





import { TopHeader, EarningCard, DashboardCard, DataCardsWrapper, EarningsCards, ReferralBanner } from "./page.islands";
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



// The auth lookup is wrapped in React cache() inside getServerSideUser, so the three
// sections below that each await it share ONE network request per render — they do not
// multiply the meapi call.
async function requireUser() {
  const response: any = await getServerSideUser(await cookies());
  if (!response || !response.user) redirect("/sign-in");
  return response.user;
}

// The header and the inventory only need the viewer's id: TopHeader reads nothing
// but `user?.id` (to pick the balance widget) and DataCards requests the counts
// with the viewer's own credentials, which the backend authenticates. So both
// render straight from the id in the session cookie instead of waiting for the
// meapi round trip. The access decision stays verified: DashboardEarnings still
// awaits requireUser(), which redirects to /sign-in when meapi rejects the session.
async function viewerIdOrRequireUser(): Promise<string> {
  const seedId = getUnverifiedUserIdFromCookie(await cookies());
  if (seedId) return seedId;
  const user = await requireUser();
  return user?.id;
}

async function DashboardHeader() {
  const userId = await viewerIdOrRequireUser();
  return <TopHeader user={{ id: userId }} title={"Dashboard"} />;
}

async function DashboardEarnings() {
  const user = await requireUser();
  return <EarningsCards user={user} />;
}

async function DashboardInventory() {
  const userId = await viewerIdOrRequireUser();
  return <DataCardsWrapper userId={userId} />;
}

// No top-level await here on purpose. This page used to `await getServerSideUser()`
// before returning anything, so the WHOLE dashboard — including the entirely static
// Getting Started grid and the referral banner — sat behind one page-level skeleton
// waiting on a network round trip. Now the static shell streams immediately and only
// the three user-dependent regions suspend, each with a skeleton shaped like itself.
export default function Dashboard() {
  return <DashboardContent />;
}

function DashboardContent() {
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <Suspense fallback={<TopHeaderSkeleton />}>
        <DashboardHeader />
      </Suspense>
      <div>
        <div>
          <div className="h-full px-4 py-2 md:px-6">
            <ReferralBanner />
            <Suspense fallback={<EarningsCardsSkeleton />}>
                    <DashboardEarnings />
            </Suspense>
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
                <DashboardInventory />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
