import ProductsList from "@/components/ui/dashboard/productslist";
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

async function AllProducts() {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  if (!user) {
    redirect("/sign-in"); // Redirect to login page
    return null; // Ensure no further rendering
  }
  return (
    <>
      <TopHeader
        title="All Products"
        buttonName="Add Products"
        buttonLink="/dashboard/createproducts"
      />
      <div className="">
        <ProductsList userId={user?.id} />
      </div>
    </>
  );
}

export default AllProducts;
