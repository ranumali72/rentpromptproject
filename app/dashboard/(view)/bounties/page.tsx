const BountyList = dynamic(() => import("@/components/ui/dashboard/bountylist"), {
  loading: () => <div>Loading...</div>,
  ssr: false // If component doesn't need SSR
});

import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { getPayloadClient } from "@/server/get-payload";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

async function AllBounty() {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  if (response.status === 401) {
    // toast.error("Session expired. Please log in again.");
    redirect('/sign-in');
    return <div>Loading...</div>;
  }

  const { user } = response;
  if (!user) {
    redirect("/sign-in"); // Redirect to login page
    return null; // Ensure no further rendering
  }
  const payload = await getPayloadClient();
  const userId = user?.id;
  const limit = 10; // Items per page
  const page = 1; // Initial page

  // Fetch products during SSR
  const { docs: initialBounty, totalDocs }: any = await payload.find({
    collection: "bounties",
    where: {
      user: { equals: userId },
    },
    limit,
    page,
  });
  return (
    <>
      <TopHeader
        user={user}
        title="All Bounty"
        buttonName="Add Bounty"
        buttonLink="/dashboard/create/bounty"
      />
      <div className="px-4 md:px-6">
        <BountyList initialBounty={initialBounty}
          totalDocs={totalDocs}
          userId={userId}
          //  title={title}
          limit={limit} />
      </div>
    </>
  );
}

export default AllBounty;
