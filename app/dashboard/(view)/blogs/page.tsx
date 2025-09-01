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

const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs?where[user][equals]=${userId}&limit=${limit}&page=${page}&depth=0`, {
  method: 'GET',
  credentials: 'include',
});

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
      <div className="px-6">
        <BlogList
          initialBlogs={initialBlogs}
          totalDocs={totalDocs}
          userId={userId}
          //  title={title}
          limit={limit}
        />
      </div>
    </>
  );
}

export default AllBlogs;














// const BlogList = dynamic(() => import("@/components/ui/dashboard/blogslist"), {
//   ssr: false // If component doesn't need SSR
// });
// import TopHeader from "@/components/ui/topheader";
// import { getServerSideUser } from "@/lib/payload-utils";
// import { t } from "i18next";
// import dynamic from "next/dynamic";
// import { cookies } from "next/headers";
// import { redirect } from "next/navigation";

// import React from "react";
// import { toast } from "sonner";

// async function AllBlogs() {
//   const nextCookies = cookies();
//   const response = await getServerSideUser(nextCookies);

//   if (response.status === 401) {
//     // toast.error("Session expired. Please log in again.");
//     redirect('/sign-in');
//     return <div>Loading...</div>;
//   }

//   const { user } = response;
  
//     if (!user) {
//       redirect("/sign-in"); // Redirect to login page
//       return null; // Ensure no further rendering
//     }
//   const userId = user?.id;
//   const limit = 100; // Items per page
//   const page = 1; // Initial page

// const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs?where[user][equals]=${userId}&limit=${limit}&page=${page}&depth=0`, {
//   method: 'GET',
//   credentials: 'include',
// });

// // const res = await fetch(
// //   `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getuserBlog?userId=${userId}&limit=100`,
// //   {
// //     method: "GET",
// //     credentials: "include",
// //   }
// // );


// // if (!res.ok) {
// //   const errorText = await res.text();
// //   throw new Error(`HTTP error! status: ${res.status}, details: ${errorText}`);
// // }

// const data = await res.json();
// console.log("data in all blogs", data);
// //console.log("data.data in all blogs", data?.data);        --> getting undefined 


// const { data: initialBlogs , totalDocs } = data?.docs;

// // // Adjust based on actual API shape
// // const initialBlogs = data?.data;
// // const totalDocs = initialBlogs?.length;


// console.log("initialBlogs in all blogs", initialBlogs);
// console.log("totalDocs in all blogs", totalDocs);
 
//   return (
//     <>
//       <TopHeader
//         user={user}
//         title="All Blogs"
//         buttonName="Add Blogs"
//         buttonLink="/dashboard/create/blog"
//       />
//       <div className="px-6">
//         <BlogList
//           initialBlogs={initialBlogs}
//           totalDocs={totalDocs}
//           userId={userId}
//           //  title={title}
//           limit={limit}
//         />
//       </div>
//     </>
//   );
// }

// export default AllBlogs;
