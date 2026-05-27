import Link from "next/link";
import RichText from "@/components/RichText";
import { TracingBeam } from "@/components/ui/tracing-beam";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import Image from "next/image";
import { User } from "@/server/payload-types";
import { Badge } from "@/components/ui/badge";
import { getServerSideUser } from "../../../../lib/payload-utils";
import { cookies } from "next/headers";
import BlogDetailButtons from "@/components/BlogDetailButtons";
import { notFound, permanentRedirect } from "next/navigation";
import { BackButton } from "@/components/ui/helper/backbutton";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { BlogViewTracker } from "@/components/BlogViewTracker";
import DescriptionToggle from "@/components/DescriptionToggle";
import BlogLikeButton from "@/components/BlogLikeButton";
import BlogShareButton from "@/components/BlogShareButton";

interface PageProps {
  params: {
    slug: string;
  };
}

type BlogResponse = {
  title?: string;
  content?: string;
  slug?: string;
  images?: { image?: { url?: string } }[];
  richText?: any;
  tags?: string;
  createdAt?: string;
  time?: number;
  user?: User;
  id?: string;
  status?: string;
  meta?: any;
  needsRedirect?: boolean;
  canonicalSlug?: string;
  likeCount?: number;
  isLiked?: boolean;
};

const FALLBACK_BLOG_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

async function fetchBlogData(slug: string): Promise<BlogResponse> {
  let cookieHeader = "";
  try {
    const cookieStore = cookies();
    cookieHeader = cookieStore.toString();
  } catch {
    // Gracefully handle environments (like build time) where cookies() is not available
  }

  const response = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/blogs/getBlogSlug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      cache: "no-store", // Disable caching for large blog responses (>2MB)
      headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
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

/** Fetch abstract default thumbnails from Media collection */
async function fetchAbstractThumbnails(): Promise<string[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/getBlogThumbnails`,
      { cache: "no-store" }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.thumbnails ?? []).map((t: any) => t?.url).filter(Boolean);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  try {
    const blogData = await fetchBlogData(params.slug);
    const img = blogData?.meta?.image?.url || blogData?.images?.[0]?.image?.url || "";
    const blogUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/blog/${params.slug}`;
    const blogimg = img ?? FALLBACK_BLOG_IMAGE;

    const baseMetadata: Metadata = {
      title: blogData?.meta?.title ?? blogData?.title ?? "RentPrompts Blog",
      description:
        blogData?.meta?.description ??
        blogData?.content ??
        "Explore insights from RentPrompts.",
      alternates: {
        canonical: `/blog/${blogData?.slug ?? params.slug}`,
      },
      openGraph: {
        title: blogData?.meta?.title ?? blogData?.title ?? "RentPrompts Blog",
        description:
          blogData?.meta?.description ??
          blogData?.content ??
          "Explore insights from RentPrompts.",
        url: blogUrl,
        siteName: "Rentprompt.com",
        images: [blogimg],
      },
      twitter: {
        title: blogData?.meta?.title ?? blogData?.title ?? "RentPrompts Blog",
        description:
          blogData?.meta?.description ??
          blogData?.content ??
          "Explore insights from RentPrompts.",
        images: [blogimg],
      },
    };

    if (process.env.SERVER_ENV === "prod") {
      return {
        ...baseMetadata,
        verification: {
          google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
        },
      };
    }

    return baseMetadata;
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
  let abstractThumbnails: string[] = [];

  try {
    // Fetch blog data and abstract thumbnails in parallel
    [blogData, abstractThumbnails] = await Promise.all([
      fetchBlogData(slug),
      fetchAbstractThumbnails(),
    ]);
    if (!blogData) {
      notFound();
    }

    if (blogData.needsRedirect && blogData.canonicalSlug) {
      permanentRedirect(`/blog/${blogData.canonicalSlug}`);
    }
  } catch (error: unknown) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    if (error instanceof Error && error.message === "Blog not found") {
      notFound();
    }

    return <p>An error occurred while fetching the blog.</p>;
  }

  const userName = blogData?.user?.user_name ?? null;
  const userEmailName = blogData?.user?.email?.split("@")[0] ?? null;
  const userId = blogData?.user?.id ?? null;
  const userImage = (blogData?.user as any)?.profileImage?.url ?? null;
  const imageUrls =
    blogData?.images
      ?.map((item) => item?.image?.url)
      .filter((url): url is string => Boolean(url && url.trim())) ?? [];

  // Priority: Author custom image → Abstract thumbnail → Hardcoded fallback
  const heroImage =
    imageUrls[0] ??
    abstractThumbnails[0] ??
    FALLBACK_BLOG_IMAGE;

  const blogId = blogData?.id;
  const authorDisplayName = userName ?? userEmailName ?? "Anonymous Author";
  const authorSlug = userName ?? userId ?? "";
  const authorLink = authorSlug ? `/users/${authorSlug}` : "/blog";
  const canPrefetchAuthor = Boolean(authorSlug);
  const summarySource = blogData?.content?.trim() ?? "";
  const blogSummary = summarySource || "Stay tuned for fresh insights and strategies from the RentPrompts team.";
  const publishedDate = blogData?.createdAt
    ? new Date(blogData.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
  const readingTime = blogData?.time ? `${blogData.time} min read` : "";
  const status = blogData?.status;

  // ISO dates for schema markup
  const schemaPublishedDate = blogData?.createdAt
    ? new Date(blogData.createdAt).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];

  return (
    <>
      {/* ✅ Blog Schema Markup for SEO */}
      <BlogPostSchema
        title={blogData?.meta?.title ?? blogData?.title ?? "RentPrompts Blog"}
        slug={slug}
        image={heroImage}
        datePublished={schemaPublishedDate}
        dateModified={schemaPublishedDate}
        author={authorDisplayName !== "Anonymous Author" ? authorDisplayName : undefined}
        description={blogSummary}
      />
      {blogId && <BlogViewTracker blogId={blogId} />}
      <Loader />
      <div className="w-full relative mx-auto justify-center mt-20 px-4">
        <div className=" mt-3 ">
          <BackButton className="mb-0 sm:mb-2 " fallbackUrl="/blog" />
        </div>
        <TracingBeam className="w-full">
          <div className="w-full flex flex-col lg:flex-row gap-6">
            {/* Left Side */}
            <div className="lg:w-9/12 space-y-10">
              <div className="mt-10 text-muted-foreground">
                <Image
                  alt={blogData?.title ?? "Blog cover image"}
                  src={heroImage}
                  className="w-full object-cover rounded-2xl aspect-video shadow-md"
                  loading="lazy"
                  width={1024}
                  height={1024}
                />
              </div>

              <div className="space-y-6 rounded-2xl border border-border bg-card/60 p-6 shadow-sm">
                <div className="space-y-4">
                  <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    Featured insight
                  </span>
                  <h1 className="heading-1 text-secondary-foreground capitalize  hidden sm:block">
                    {blogData?.title}
                  </h1>
                  <h5 className="text-secondary-foreground capitalize  block sm:hidden text-lg font-semibold">
                    {blogData?.title}
                  </h5>
                  <DescriptionToggle description={blogSummary} />
                </div>

                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3">
                    <Link
                      prefetch={canPrefetchAuthor}
                      href={authorLink}
                      className={
                        !canPrefetchAuthor
                          ? "pointer-events-none opacity-70"
                          : ""
                      }
                    >
                      <Image
                        alt={"User"}
                        src={
                          userImage ??
                          `https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain`
                        }
                        height={40}
                        width={40}
                        className="object-cover rounded-full aspect-square shadow-md"
                        loading="lazy"
                      />
                    </Link>
                    <div className="flex flex-col md:flex-row md:items-center md:space-x-4">
                      <Link
                        prefetch={canPrefetchAuthor}
                        className="text-md font-medium capitalize text-foreground"
                        href={authorLink}
                      >
                        {authorDisplayName}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        {publishedDate && <span>{publishedDate}</span>}
                        {publishedDate && readingTime ? <span>•</span> : null}
                        {readingTime && <span>{readingTime}</span>}
                      </div>
                    </div>
                  </div>
                  {blogId && (
                    <BlogDetailButtons
                      user={user}
                      userId={userId ?? undefined}
                      blogId={blogId}
                      status={status}
                    />
                  )}
                </div>
              </div>

              <div className="rich-text-container">
                <RichText
                  content={blogData?.richText}
                />
              </div>
            </div>

            {/* Right Side */}
            <aside className="lg:w-3/12 max-w-sm space-y-4">
              <div className="mt-10 rounded-2xl border border-border bg-card/60 p-6 shadow-sm">
                <h2 className="heading-2 mb-4 text-foreground">Quick facts</h2>
                <div className="space-y-3 text-sm text-muted-foreground">
                  {publishedDate && (
                    <div className="flex items-center justify-between">
                      <span>Published</span>
                      <span className="font-medium text-foreground">
                        {publishedDate}
                      </span>
                    </div>
                  )}
                  {readingTime && (
                    <div className="flex items-center justify-between">
                      <span>Reading time</span>
                      <span className="font-medium text-foreground">
                        {readingTime}
                      </span>
                    </div>
                  )}
                  <div className="pt-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      Tags
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge className="capitalize bg-accent text-accent-foreground">
                        #{blogData?.tags ?? "general"}
                      </Badge>
                    </div>
                  </div>
                  {blogId && (
                    <div className="pt-4 border-t border-border space-y-3">
                      <h3 className="text-sm font-semibold text-foreground">
                        Engagement
                      </h3>
                      <div className="flex flex-wrap items-center gap-3">
                        <BlogLikeButton
                          blogId={blogId}
                          initialLikes={blogData?.likeCount ?? 0}
                          isInitiallyLiked={Boolean(blogData?.isLiked)}
                        />
                        <BlogShareButton
                          blogTitle={blogData?.title ?? ""}
                          blogUrl={`${process.env.NEXT_PUBLIC_SERVER_URL}/blog/${slug}`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </TracingBeam>
      </div>
    </>
  );
};

export default BlogDetails;
