const BountyList = dynamic(
  () => import("@/components/ui/dashboard/bountylist"),
  {
    ssr: false, // If component doesn't need SSR
  }
);

import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

async function fetchBountyData(token: string, limit: number, page: number) {

   const nextCookies = cookies();
  const res = await getServerSideUser(nextCookies);
   const { user } = res;
  
    if (!user) {
      redirect("/sign-in"); // Redirect to login page
      return null; // Ensure no further rendering
    }
    const userId = user?.id;

  const response = await fetch(
   // `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/my-bounties?limit=${limit}&page=${page}&depth=0`,
     `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties?where[user][equals]=${userId}&?limit=${limit}&page=${page}&depth=0`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Authorization: `JWT ${token}`,
      },
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Bounties not found");
    }
    throw new Error("API fetch failed");
  }

  const data = await response.json();
  return {
    docs: data.docs || [],
    totalDocs: data.totalDocs || 0,
  };
}

async function AllBounty() {
  const nextCookies = cookies();
  const token = nextCookies.get("payload-token")?.value;
  const response = await getServerSideUser(nextCookies);

  if (response.status === 401) {
    redirect("/sign-in");
    return <div>Loading...</div>;
  }

  const { user } = response;
  if (!user) {
    redirect("/sign-in");
    return null;
  }

  const userId = user.id;
  const limit = 10; // Items per page
  const page = 1; // Initial page

  // Fetch bounties during SSR
  let initialBounty, totalDocs;

  try {
    const bountyData = await fetchBountyData(token, limit, page);
    initialBounty = bountyData.docs;
    totalDocs = bountyData.totalDocs;

  } catch (error) {
    console.error("Error fetching bounties:", error);
    initialBounty = [];
    totalDocs = 0;
  }


  return (
    <>
      <TopHeader
        user={user}
        title="All Bounty"
        buttonName="Add Bounty"
        buttonLink="/dashboard/create/bounty"
      />
      <div className="px-4 md:px-6">
        <BountyList
          initialBounty={initialBounty}
          totalDocs={totalDocs}
          userId={userId}
          //  title={title}
          token={token}
          limit={limit}
        />
      </div>
    </>
  );
}

export default AllBounty;
