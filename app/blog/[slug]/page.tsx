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
import { Metadata, ResolvingMetadata } from "next";
import { title } from "process";
import { log } from "console";

interface PageProps {
  searchParams: {
    id: string;
  };
}

export async function generateMetadata(
  { searchParams: { id } }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const payload = await getPayloadClient();
  const previousImage = (await parent).openGraph?.images || [];


  const blog: any = await payload.findByID({
    collection: "blogs",
    id: id,
  });

  const img = blog.images[0]?.image?.url;
  const blogUrl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/blog/slug?id=${blog.id}`;
  const blogimg = img ? img : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png";
// console.log('====================================');
// console.log(blog);
// console.log('====================================');
  return {
    title: blog.title,
    description: blog?.content,
    alternates:{
      canonical:`/blog/slug?id=${blog.id}`,
    },
    openGraph: {
      title: blog.title,
      description: blog?.content,
      url: blogUrl,
      siteName: "Rentprompt.com",
      images: [blogimg],
    },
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
      <div className="w-11/12 md:w-9/12 mx-auto justify-center pt-8 md:mt-20">
        <TracingBeam className="">
          <div className="md:flex md:flex-wrap justify-between items-center">
            <button className="text-indigo-200 px-2 bg-indigo-700 py-2 my-4 rounded-lg shadow shadow-indigo-900">
              <div className="flex items-center text-md font-bold">
                <ArrowLeft />
                <p className="">
                  <Link href="/blog">Back to Blogs</Link>
                </p>
              </div>
            </button>

            <div className="flex gap-2 text-sm md:text-lg text-indigo-200 font-bold">
              <p>{blog.time} min read</p>
              <span> | </span>
              <p>
                {new Date(blog.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          <h1 className="text-xl md:text-5xl font-bold text-white mb-4 pt-12 ">
            {blog.title}
          </h1>
          <div className="py-4">
              <img
                alt={blog.title}
                src={blog.images[0]?.image?.url}
                className=' w-full h-[50vh] object-cover rounded-lg shadow-md'
              />
            </div>
          <div className="text-white">
            {/* <p>{blog.content}</p> */}
            {/* <RichText content={blog?.richText} /> */}
          </div>
        </TracingBeam>
      </div>
    </>
  );
};

export default BlogDetails;
