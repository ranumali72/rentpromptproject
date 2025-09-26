import Link from "next/link";
import RichText from "@/components/RichText";
import { ArrowLeft } from "lucide-react";
import { TracingBeam } from "@/components/ui/tracing-beam";
import Loader from "@/components/Loader";
import { Metadata } from "next"; // Note: Removed ResolvingMetadata if not needed
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import BlogDetailButtons from "@/components/BlogDetailButtons";
import { notFound } from "next/navigation"; // Import for 404 handling
import { getServerSideUser } from "../../../../lib/payload-utils"; // Assuming this is still relevant; adjust if needed

interface PageProps {
  params: {
    slug: string;
  };
}

// Helper function to fetch blog data from API (reusable to avoid duplication)
async function fetchBlogData(slug: string) {
  const response = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/blogs/getBlogSlug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
    }
  );
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Blog not found"); // We'll catch this for notFound()
    }
    throw new Error("API fetch failed");
  }

  const data = await response.json();
  return data.docs[0]; // Assume this matches your blog data shape
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  try {
    const blogData = await fetchBlogData(params.slug);

    const img = blogData?.images?.[0]?.image?.url;
    const blogUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/blog/${params.slug}`;
    const blogimg = img
      ? img
      : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

    return process.env.SERVER_ENV === "prod"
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
  } catch (error) {
    // Fallback metadata if fetch fails
    return {
      title: "Blog Not Found",
      description: "The requested blog could not be found.",
    };
  }
}

const BlogDetails = async ({ params: { slug } }: PageProps) => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies); // Assuming this is still needed

  let blogData;
  try {
    blogData = await fetchBlogData(slug);
  } catch (error) {
    if (error.message === "Blog not found") {
      notFound(); // Triggers Next.js 404 page
    }
    // Optional: Log error or show generic error page
    return <p>An error occurred while fetching the blog.</p>;
  }

  const userName = blogData?.user?.user_name;
  const userEmailName = blogData?.user?.email?.split("@")[0];
  const userId = blogData?.user?.id;
  const userImage = blogData?.user?.profileImage?.url;
  const imageUrls = blogData?.images?.map((item: any) => item.image.url);
  const blogId = blogData?.id;

  return (
    <>
      <Loader />
      <div className="w-full relative mx-auto justify-center mt-20 px-4">
        <TracingBeam className="w-full">
          <div className="w-full flex flex-col lg:flex-row gap-6">
            {/* Left Side */}
            <div className="lg:w-9/12">
              <div className="md:flex md:flex-wrap justify-between items-center">
                <Link href="/blog" className="absolute -left-32 top-0">
                  <button className="text-indigo-200 px-2 bg-indigo-700 py-2 my-2 rounded-lg shadow shadow-indigo-900">
                    <div className="flex items-center text-md font-bold">
                      <ArrowLeft />
                      {/* <span>Back to Blogs</span> */}
                    </div>
                  </button>
                </Link>
              </div>

              <div className="text-white/70">
                <img
                  alt={blogData?.title}
                  src={imageUrls?.[0]} // Assuming first image; adjust if needed
                  className="w-full object-cover rounded-2xl aspect-video shadow-md"
                  loading="lazy"
                />
              </div>

              <div className="mt-4 mb-8">
                <h1
                  className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text 
                text-transparent mb-2 capitalize"
                >
                  {blogData?.title}
                </h1>
              </div>

              <div className="flex justify-between">
                <div className="flex gap-3 items-center">
                  <Link href={`/users/${userName}`}>
                    <Image
                      alt={userImage ?? "User avatar"}
                      src={userImage ?? "/png/avatar/2.png"}
                      height={40}
                      width={40}
                      className="object-cover rounded-full aspect-square shadow-md"
                      loading="lazy"
                    />
                  </Link>
                  <div className="flex flex-col md:flex-row md:space-x-2">
                    <div className="flex flex-row gap-2">
                      <div>
                        <Link
                          className="text-md font-medium capitalize"
                          href={`/users/${userName}`}
                        >
                          {userName ?? userEmailName}
                        </Link>
                      </div>
                    </div>
                    <span className="hidden md:flex">•</span>
                    <div className="flex flex-row gap-2">
                      <h4 className="text-md font-medium">
                        {new Date(blogData?.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </h4>
                      <span>•</span>
                      <h4 className="text-md font-medium">
                        {blogData?.time} min read
                      </h4>
                    </div>
                  </div>
                </div>
                <BlogDetailButtons
                  user={user}
                  userId={userId}
                  blogId={blogId}
                />
              </div>

              <RichText
                content={blogData?.richText}
                className="mt-8 text-white/80"
              />
            </div>

            {/* Right Side */}
            <div className="lg:w-3/12 max-w-sm space-y-4">
              <div className="">
                <h2 className="text-xl font-semibold mb-2">Tags:</h2>
                <div className="flex flex-wrap">
                  <Badge variant="gradient">#{blogData?.tags} </Badge>
                </div>{" "}
              </div>
            </div>
          </div>
        </TracingBeam>
      </div>
    </>
  );
};

export default BlogDetails;
