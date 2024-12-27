import Link from "next/link";
import { getPayloadClient } from "@/server/get-payload";
import RichText from "@/components/RichText";
import { ArrowLeft } from "lucide-react";
import { TracingBeam } from "@/components/ui/tracing-beam";
import Loader from "@/components/Loader";
import { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import userIcon from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import { User } from "@/server/payload-types";
import { Blog, Media } from "@/server/payload-types";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }): Promise<Metadata> {
  const payload = await getPayloadClient();
  // const previousImage = (await parent).openGraph?.images || [];

  const blog: any = await payload.find({
    collection: "blogs",
    where: {
      slug: {
        equals: params.slug,
      },
    },
  });
  const blogData = blog?.docs[0] as any;
  const img = blog?.docs[0]?.images[0]?.image?.url;
  const blogUrl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/blog/${blog.slug}`;
  const blogimg = img
    ? img
    : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png";

  const metadata: Metadata =
    process.env.SERVER_ENV === "prod"
      ? {
        title: blogData?.title,
        description: blogData?.content,
        alternates: {
          canonical: `/blog/${blogData?.slug}`,
        },
        openGraph: {
          title: blogData.title,
          description: blogData?.content,
          url: blogUrl,
          siteName: "Rentprompt.com",
          images: [blogimg],
        },
        verification: {
          google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
        },
      }
      : null;

  return metadata;
}

const BlogDetails = async ({ params: { slug } }: PageProps) => {
  const payload = await getPayloadClient();
  const blog = await payload.find({
    collection: "blogs",
    where: {
      slug: {
        equals: slug,
      },
    },
  });
  if (!blog) {
    return <p>Blog not found</p>;
  }

  const blogData = blog.docs[0] as any;
  const userName = (blogData?.user as User).user_name;
  const userEmailName = (blogData?.user as User)?.email?.split("@")[0];
  const userId = (blogData?.user as User)?.id;
  const userImage = (blogData?.user as any)?.profileImage?.url;
  const imageUrls = blogData.images.map((item) => item.image.url);

  return (
    <>
      <Loader />
      <div className="w-11/12 md:w-9/12 mx-auto justify-center pt-8 md:mt-20">
        <TracingBeam className="">
          <div className="md:flex md:flex-wrap justify-between items-center">
            <Link href="/blog">
              <button className="text-indigo-200 px-2 bg-indigo-700 py-2 my-2 rounded-lg shadow shadow-indigo-900">
                <div className="flex items-center text-md font-bold">
                  <ArrowLeft />
                  {/* <span>Back to Blogs</span> */}
                </div>
              </button>
            </Link>
          </div>


        <div className="mt-12">
          <Badge className=" bg-black/[0.3] text-indigo-200 rounded-lg my-2 border border-violet-600">
            {blogData?.tags}{" "}
          </Badge>
          <h1 className="text-xl md:text-5xl font-bold text-white/80 mb-4">
            {blogData?.title}
          </h1>
          <h3 className="text-muted-foreground font-bold">
            {blogData?.content}
          </h3>
        </div>

          <div className="text-yellow-400 font-bold text-sm flex space-x-2 py-4">
            <span>
              {new Date(blogData.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span>|</span>
            <span>{blogData?.time} min read</span>
            {/* <span>|</span> */}
            <span className="text-yellow-400">
              <Link
                className=""
                href={`/users/${userName}`}
              >
                by {userName ?? userEmailName}
              </Link>
            </span>
          </div>

          <div className="text-white/70">
            <img
              alt={blogData?.title}
              src={imageUrls}
              className="w-full h-[50vh] py-4 object-cover rounded-lg shadow-md"
              loading="lazy"
            />
          </div>
          <RichText content={blogData?.richText} />
        </TracingBeam>
      </div>
    </>
  );
};

export default BlogDetails;
