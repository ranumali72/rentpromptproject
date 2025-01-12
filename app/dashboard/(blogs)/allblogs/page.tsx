import BlogList from "@/components/ui/dashboard/blogslist";
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import React from "react";

async function AllBlogs() {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
    if (!user) {
      redirect("/sign-in"); // Redirect to login page
      return null; // Ensure no further rendering
    }
  return (
    <>
      <TopHeader
        title="All Blogs"
        buttonName="Add Blogs"
        buttonLink="/dashboard/createblogs"
      />
      <div className="px-6">
        <BlogList userId={user?.id} />
      </div>
    </>
  );
}

export default AllBlogs;
