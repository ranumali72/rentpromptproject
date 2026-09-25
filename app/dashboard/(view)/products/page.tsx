import Productslist from "@/components/ui/dashboard/productslist";
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { getPayloadClient } from "@/server/get-payload";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";
import { toast } from "sonner";
// import ProductsList from "./productlistor";

async function AllProducts() {
  const nextCookies = await cookies();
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
  const limit = 10; // Items per page
  const page = 1; // Initial page

  const token = nextCookies.get("payload-token")?.value;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/my-products/${userId}?limit=${limit}&page=${page}`,
    //  `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products?where[user][equals]=${userId}&?limit=${limit}&page=${page}&depth=1`,
    {
      method: "GET",
      // Server-side fetch does NOT auto-forward the browser cookie, so the
      // backend can't identify the owner unless we pass the token explicitly.
      // Without it, canSeePrivate is false and pending/denied products + review
      // notes are hidden from the owner's own dashboard.
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    }
  );
  // if (!res.ok) {
  //   const errorText = await res.text();
  //   throw new Error(`HTTP error! status: ${res.status}, details: ${errorText}`);
  // }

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
          limit={limit}
        />
      </div>
    </>
  );
}

export default AllProducts;
