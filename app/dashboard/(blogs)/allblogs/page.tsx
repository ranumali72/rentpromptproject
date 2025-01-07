import BlogList from "@/components/ui/dashboard/blogslist";
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import React from "react";

async function AllBlogs() {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  return (
    <>
      <TopHeader
        title="All Blogs"
        buttonName="Add Blogs"
        buttonLink="/dashboard/createblogs"
      />
      <div className="px-6 md:px-8">
        <BlogList userId={user?.id} />
      </div>
    </>
  );
}

export default AllBlogs;
