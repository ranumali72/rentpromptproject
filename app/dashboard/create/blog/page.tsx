import BlogMultiStepForm from "@/components/Blogs/createBlogForm";
import CreateBountyForm from "@/components/bountysteps/createform";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import React from "react";


const CreateBlog = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  return <div>
    <BlogMultiStepForm user={user}/>
  </div>;
};

export default CreateBlog;
