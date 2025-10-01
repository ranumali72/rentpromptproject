import Link from "next/link";
import RichText from "@/components/RichText";
import { ArrowLeft } from "lucide-react";
import { TracingBeam } from "@/components/ui/tracing-beam";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import Image from "next/image";
import { User } from "@/server/payload-types";
import { Badge } from "@/components/ui/badge";
import { getServerSideUser } from "../../../../lib/payload-utils";
import { cookies } from "next/headers";
import BlogDetailButtons from "@/components/BlogDetailButtons";
import { notFound } from "next/navigation";

interface PageProps {
  params: {
    slug: string;
  };
}

type BlogResponse = {
  title?: string;
  content?: string;
  slug?: string;
  images?: { image: { url: string } }[];
  richText?: any;
  tags?: string;
  createdAt?: string;
  time?: number;
  user?: User;
  id?: string;
};

async function fetchBlogData(slug: string): Promise<BlogResponse> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getBlogSlug/${encodeURIComponent(
      slug
    )}`,
    {
      method: "GET",
      next: { revalidate: 60 },
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Blog not found");
    }

    throw new Error("API fetch failed");
  }

  const data = await response.json();
  return data.docs?.[0];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const blogData = await fetchBlogData(params.slug);

    const img = blogData?.images?.[0]?.image?.url;
    const blogUrl = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/blog/${params.slug}`;
    const blogimg =
      img ?? "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

    return process.env.SERVER_ENV === "prod"
      ? {
          title: blogData?.title,
          description: blogData?.content,
          alternates: {
            canonical: `/blog/${blogData?.slug}`,
          },
          openGraph: {
            title: blogData?.title ?? "Rentprompt.com Blog",
            description: blogData?.content,
            url: blogUrl,
            siteName: "Rentprompt.com",
            images: [blogimg],
          },
          verification: {
            google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
          },
        }
      : {};
  } catch (error) {
    return {
      title: "Blog Not Found",
      description: "The requested blog could not be found.",
    };
  }
}

const BlogDetails = async ({ params: { slug } }: PageProps) => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  let blogData: BlogResponse | undefined;
  try {
    blogData = await fetchBlogData(slug);
    if (!blogData) {
      notFound();
    }
  } catch (error: any) {
    if (error?.message === "Blog not found") {
      notFound();
    }

    return <p>An error occurred while fetching the blog.</p>;
  }

  const userName = blogData?.user?.user_name;
  const userEmailName = blogData?.user?.email?.split("@")[0];
  const userId = blogData?.user?.id;
  const userImage = (blogData?.user as any)?.profileImage?.url;
  const imageUrls = blogData?.images?.map((item) => item.image.url);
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
                <Link prefetch={true} href="/blog" className="absolute -left-32 top-0">
                  <button className="text-primary-foreground px-2 bg-primary py-2 my-2 rounded-lg shadow shadow-md">
                    <div className="flex items-center text-md font-bold">
                      <ArrowLeft />
                    </div>
                  </button>
                </Link>
              </div>

              <div className="text-muted-foreground">
                <img
                  alt={blogData?.title}
                  src={imageUrls?.[0]}
                  className="w-full object-cover rounded-2xl aspect-video shadow-md"
                  loading="lazy"
                />
              </div>

              <div className="mt-4 mb-8">
                <h1 className="heading-1 capitalize mb-2 text-foreground">
                  {blogData?.title}
                </h1>
              </div>

              <div className="flex justify-between">
                <div className="flex gap-3 items-center">
                  <Link prefetch={true} href={`/users/${userName}`}>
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
                          prefetch={true}
                          className="text-md font-medium capitalize text-foreground"
                          href={`/users/${userName}`}
                        >
                          {userName ?? userEmailName}
                        </Link>
                      </div>
                    </div>
                    <span className="hidden md:flex text-muted-foreground">•</span>
                    <div className="flex flex-row gap-2">
                      <h4 className="text-md font-medium text-muted-foreground">
                        {blogData?.createdAt
                          ? new Date(blogData.createdAt).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : ""}
                      </h4>
                      <span className="text-muted-foreground">•</span>
                      <h4 className="text-md font-medium text-muted-foreground">
                        {blogData?.time} min read
                      </h4>
                    </div>
                  </div>
                </div>
                <BlogDetailButtons user={user} userId={userId} blogId={blogId} />
              </div>
              <RichText content={blogData?.richText} className="mt-8 text-muted-foreground" />
            </div>
            {/* Right Side */}
            <div className="lg:w-3/12 max-w-sm space-y-4">
              <div className="">
                <h2 className="heading-2 mb-2 text-foreground">Tags:</h2>
                <div className="flex flex-wrap">
                  <Badge className="capitalize bg-accent text-accent-foreground">
                    #{blogData?.tags}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </TracingBeam>
      </div>
    </>
  );
};

export default BlogDetails;