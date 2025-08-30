import AIAppList from "@/components/ui/dashboard/applist";
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

async function aiApps() {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  if (response.status === 401 || !response.user) {
    redirect("/sign-in");
  }

  const userId = response.user?.id;
  const limit = 10;
  const page = 1;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps?where[creator][equals]=${userId}&limit=${limit}&page=${page}&depth=1`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error("Failed to fetch AI Apps");
  }

  const data = await res.json();
  const { docs: initialRapps, totalDocs } = data;

  return (
    <>
      <TopHeader
        user={response.user}
        title="All AI Apps"
        buttonName="Add AI App"
        buttonLink="https://rentprompts.ai/dashboard"
      />
      <div className="px-6">
        <AIAppList
          initialRapps={initialRapps}
          totalDocs={totalDocs}
          userId={userId}
          limit={limit}
        />
      </div>
    </>
  );
}

export default aiApps;
