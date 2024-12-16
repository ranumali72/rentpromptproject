import BountyList from "@/components/ui/dashboard/bountylist";
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import React from "react";

async function AllBounty() {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  return (
    <>
      <TopHeader
        title="All Bounty"
        buttonName="Add Bounty"
        buttonLink="/dashboard/createbounty"
      />
      <div className="px-6 md:px-8">
        <BountyList userId={user?.id} />
      </div>
    </>
  );
}

export default AllBounty;
