const BlogList = dynamic(() => import("@/components/ui/dashboard/blogslist"), {
  ssr: false, // If component doesn't need SSR
});
import TopHeader from "@/components/ui/topheader";
import { getServerSideUser } from "@/lib/payload-utils";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import React from "react";
import { toast } from "sonner";

async function AllBlogs() {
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
    return null; // Ensure no further rendering
  }
  const userId = user?.id;
  const limit = 0; // Items per page
  const page = 1; // Initial page
  const userIdAsString = userId.toString();
  const role =user?.role
  const token = nextCookies.get("payload-token")?.value;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getuserBlog/${userId}?page=${page}&limit=${limit}`,
    {
      method: "GET",
      // Server-side fetch does NOT auto-forward the browser cookie. Without the
      // token the backend treats the request as anonymous (canSeePrivate=false)
      // and hides the author's own draft/pending/denied blogs + review notes.
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    }
  );

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`HTTP error! status: ${res.status}, details: ${errorText}`);
  }

  const data = await res.json();
  const { docs: initialBlogs, totalDocs } = data;
  return (
    <>
      <TopHeader
        user={user}
        title="All Blogs"
        buttonName="Add Blogs"
        buttonLink="/dashboard/create/blog"
      />
      <div className="px-2 mb-4">
        <BlogList
          initialBlogs={initialBlogs}
          totalDocs={totalDocs}
          userId={userId}
          role = {role}
          //  title={title}
          limit={limit}
        />
      </div>
    </>
  );
}

export default AllBlogs;