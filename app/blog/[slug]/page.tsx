import { Blog } from "@/server/payload-types";
import Link from "next/link";
import { getPayloadClient } from "@/server/get-payload";
import RichText from "@/components/RichText";
import { ArrowLeft } from "lucide-react";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { twMerge } from "tailwind-merge";
import serialize from "@/components/RichText/serialize";
import Loader from "@/components/Loader";
import { promises } from "dns";
import { Metadata } from "next";
import { title } from "process";
import { log } from "console";

interface PageProps {
  searchParams: {
    id: string;
  };
}
export async function generateMetadata({
  searchParams: { id },
}: PageProps): Promise<Metadata> {
  const payload = await getPayloadClient();
  const blog: any = await payload.findByID({
    collection: "blogs",
    id: id,
  });

  // console.log('====================================');
  // console.log("blog.images?.url",blog.images[0].image.url);
  // console.log('====================================');
  return {
    title: blog.title,
    openGraph:{
      images:[{
        url:blog.images[0]?.image?.url
      }]
    }
  };
}

const BlogDetails = async ({ searchParams: { id } }: PageProps) => {
  const payload = await getPayloadClient();
  const blog: any = await payload.findByID({
    collection: "blogs",
    id: id,
  });
  if (!blog) {
    return <p>Blog not found</p>;
  }

  return (
    <>
      <Loader />
      <div className="container w-11/12 md:w-3/4 mx-auto p-4 pt-8 md:mt-20 shadow-lg shadow-cyan-500">
        <TracingBeam className="">
          <div className="md:flex md:flex-wrap justify-between items-center text-cyan-400">
            <button className="text-indigo-200 px-2 bg-indigo-700 py-2 my-4 rounded-lg shadow shadow-indigo-900">
              <div className="flex items-center text-md font-bold">
                <ArrowLeft />
                <p className="">
                  <Link href="/blog">Back to Blogs</Link>
                </p>
              </div>
            </button>
            <div className="md:flex text-sm font-bold">
              <p>
                Posted On: {new Date(blog.createdAt).toLocaleDateString()}{" "}
              </p>
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 pt-12 ">
            {blog.title}
          </h1>
          <div className="text-indigo-200">
            <p>{blog.content}</p>
            <RichText content={blog?.richText} />
          </div>
        </TracingBeam>
      </div>
    </>
  );
};

export default BlogDetails;
