// const ProductsList = dynamic(() => import("@/components/ui/dashboard/productslist"), {
//   ssr: false // If component doesn't need SSR
// });

import Productslist from "@/components/ui/dashboard/productslist";
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { getPayloadClient } from "@/server/get-payload";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";
import { toast } from "sonner";

async function AllProducts() {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  if (response.status === 401) {
    // toast.error("Session expired. Please log in again.");
    redirect("/sign-in");
    return <div>Loading...</div>;
  }
  const { user } = response;
  if (!user) {
    redirect("/sign-in"); // Redirect to login page
    // Ensure no further rendering
  }
  // const payload = await getPayloadClient();
  const userId = user?.id;
  const createdByEmail = user?.email;
  const limit = 10; // Items per page
  const page = 1; // Initial page
 
  const token = nextCookies.get("payload-token")?.value;
  const res = await fetch(
   // `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/my-products?limit=${limit}&page=${page}`,
     `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products?where[user][equals]=${userId}&?limit=${limit}&page=${page}&depth=0`,
    {
      method: "GET",
      headers: {
        Authorization: `JWT ${token}`,
      },
      credentials: "include", // important to send cookies/session
    }
  );
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`HTTP error! status: ${res.status}, details: ${errorText}`);
  }

  const data = await res.json();
  const { docs: initialProducts, totalDocs } = data;

  return (
    <>
      <TopHeader
        user={user}
        title="All Products"
        buttonName="Add Products"
        buttonLink="/dashboard/create/product"
      />
      <div className="">
        <Productslist
          initialProducts={initialProducts}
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

export default AllProducts;
