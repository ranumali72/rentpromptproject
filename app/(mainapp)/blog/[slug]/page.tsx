import { cache } from "react";
import { seoMetadataOn } from "@/lib/seo/env";
import Link from "next/link";
import RichText from "@/components/RichText";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { Metadata } from "next";
import Image from "next/image";
import { User } from "@/server/payload-types";
import { Badge } from "@/components/ui/badge";
import { cookies } from "next/headers";
import BlogDetailButtons from "@/components/BlogDetailButtons";
import { notFound, permanentRedirect } from "next/navigation";
import { BackButton } from "@/components/ui/helper/backbutton";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { BlogViewTracker } from "@/components/BlogViewTracker";
import { getProfileImageUrl, stripHtml } from "@/lib/utils";
import DescriptionToggle from "@/components/DescriptionToggle";
import BlogLikeButton from "@/components/BlogLikeButton";
import ShareButton from "@/components/ui/ShareButton";
import BlogTableOfContents, { TocHeading } from "@/components/BlogTableOfContents";
import { BlogCommentsSection } from "@/components/Blogs/BlogCommentsSection";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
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

// Wrapped in React's cache() so generateMetadata + the page body share ONE
// network request instead of two. Still cache: "no-store" at the fetch level —
// the response is cookie-scoped (author can see their own unapproved blog) so
// it's not safe to share across different requests/users, only deduped
// within this one request.
const fetchBlogData = cache(async (slug: string): Promise<BlogResponse> => {
  // Sent as an Authorization header, not a forwarded Cookie: Payload 3.90 ignores a
  // cookie token on requests without a browser Origin / Sec-Fetch-Site (CSRF check),
  // so a server-side fetch forwarding the cookie was silently anonymous.
  let token: string | undefined;
  try {
    token = (await cookies()).get("payload-token")?.value || undefined;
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
      headers: token ? { Authorization: `JWT ${token}` } : undefined,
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
});

/** Fetch abstract default thumbnails from Media collection — genuinely public,
 * no cookie/auth dependency, safe to cache across requests and users. */
async function fetchAbstractThumbnails(): Promise<string[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/getBlogThumbnails`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.thumbnails ?? []).map((t: any) => t?.url).filter(Boolean);
  } catch {
    return [];
  }
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  try {
    const blogData = await fetchBlogData(params.slug);
    // Relative: resolved against metadataBase, and the same path as the canonical.
    const blogPath = `/blog/${encodeURIComponent(blogData?.slug ?? params.slug)}`;
    // Use `||` not `??`: the field accessors above can yield "" (empty string),
    // which `??` would NOT replace — leaving an empty OG/Twitter image. `||`
    // correctly falls through empty strings to the branded fallback.
    const blogimg =
      blogData?.meta?.image?.url || blogData?.images?.[0]?.image?.url || FALLBACK_BLOG_IMAGE;

    const blogTitle =
      blogData?.meta?.title ?? blogData?.title ?? "RentPrompts Blog";

    // `content` is the full article body as HTML — strip and cap it.
    const blogDescription =
      stripHtml(
        blogData?.meta?.description ?? blogData?.content ?? "",
        155,
      ) || "Explore insights from RentPrompts.";

    const baseMetadata: Metadata = {
      title: blogTitle,
      description: blogDescription,
      alternates: {
        canonical: blogPath,
        types: { "application/rss+xml": "/blog/rss.xml" },
      },
      openGraph: {
        title: blogTitle,
        description: blogDescription,
        url: blogPath,
        siteName: "RentPrompts",
        type: "article",
        ...(blogData?.createdAt ? { publishedTime: blogData.createdAt } : {}),
        images: [blogimg],
      },
      twitter: {
        card: "summary_large_image",
        title: blogTitle,
        description: blogDescription,
        images: [blogimg],
      },
    };

    if (seoMetadataOn()) {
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
      // No noindex: this is the error path (fetch failed). Missing posts are a
      // real HTTP 404 from layout.tsx (assertRecordExists).
    };
  }
}

/** Extract headings from Lexical richText JSON to build Table of Contents */
function extractTocHeadings(richText: any): TocHeading[] {
  if (!richText?.root?.children) return [];
  const headings: TocHeading[] = [];
  const HEADING_TYPES = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

  const walk = (nodes: any[], depth = 0) => {
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (!node) continue;
      // Handle direct heading type (h1..h6)
      if (HEADING_TYPES.has(node.type)) {
        const text = (node.children ?? []).map((c: any) => c.text || "").join("");
        if (text.trim()) {
          const level = parseInt(node.type[1], 10);
          const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + `-${i}`;
          headings.push({ id, text: text.trim(), level });
        }
      }
      // Handle "heading" type with tag property
      if (node.type === "heading" && node.tag && node.tag.match(/^h[1-6]$/)) {
        const text = (node.children ?? []).map((c: any) => c.text || "").join("");
        if (text.trim()) {
          const level = parseInt(node.tag[1], 10);
          const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + `-${i}`;
          headings.push({ id, text: text.trim(), level });
        }
      }
      if (node.children) walk(node.children, depth + 1);
    }
  };

  walk(richText.root.children);
  return headings;
}

const BlogDetails = async (props: PageProps) => {
  const params = await props.params;

  const {
    slug
  } = params;

  // No server-side viewer lookup (meapi) here: the only viewer-dependent UI, the
  // author's Edit/Delete buttons, reads the verified profile UserContext already
  // fetches in the browser. So the article no longer waits for meapi, and a
  // logged-in view costs one meapi request instead of two (server + browser).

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
  const userImage = getProfileImageUrl((blogData?.user as any)?.profileImage);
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
  const tocHeadings = extractTocHeadings(blogData?.richText);
  const publishedDate = blogData?.createdAt
    ? new Date(blogData.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
  const readingTime = blogData?.time ? `${blogData.time} min read` : "";
  const status = blogData?.status;

  // ISO date for schema markup — only from the record. A missing createdAt must
  // stay missing: substituting today's date would publish a false claim.
  const schemaPublishedDate = blogData?.createdAt
    ? new Date(blogData.createdAt).toISOString().split("T")[0]
    : undefined;
  // `content` is the raw HTML body; structured data needs a short plain-text summary.
  const schemaDescription =
    stripHtml(blogData?.meta?.description || blogData?.content || "", 300) ||
    undefined;

  return (
    <>
      {/* ✅ Blog Schema Markup for SEO */}
      <BlogPostSchema
        title={blogData?.meta?.title ?? blogData?.title ?? "RentPrompts Blog"}
        slug={blogData?.slug ?? slug}
        image={heroImage}
        datePublished={schemaPublishedDate}
        author={authorDisplayName !== "Anonymous Author" ? authorDisplayName : undefined}
        authorUrl={userName ? `/users/${encodeURIComponent(userName)}` : undefined}
        description={schemaDescription}
      />
      {blogId && <BlogViewTracker blogId={blogId} />}
      <div className="w-full relative mx-auto mt-20 px-3 md:px-10">
        {/* Back button — absolutely positioned top-left, floating above content */}
        <div className="absolute top-3 left-4 md:left-6 z-10">
          <BackButton className="mb-0" fallbackUrl="/blog" />
        </div>
        <div
          id="blog-content-row"
          className="w-full max-w-6xl mx-auto flex flex-col lg:flex-row gap-8 items-start pt-10"
        >
          {/* Left Side — wrapped in TracingBeam */}
          <div className="w-full lg:flex-1 min-w-0 md:pl-12">
            <TracingBeam className="w-full">
              <div className="space-y-10">
                <div className="mt-2 text-muted-foreground">
                  {/* Stretch to fully fill the frame — whole image stays
                      visible (no crop) and there are no empty bars/gaps. */}
                  <Image
                    alt={blogData?.title ?? "Blog cover image"}
                    src={heroImage}
                    className="w-full object-fill rounded-2xl aspect-video shadow-md"
                    // LCP element: load eagerly + preload (fetchpriority high)
                    // instead of lazy, which was delaying Largest Contentful Paint.
                    priority
                    width={1024}
                    height={1024}
                  />
                </div>

                <div className="space-y-6 rounded-2xl border border-border bg-card/60 p-6 shadow-sm">
                  <div className="space-y-4">
                    <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                      Featured insight
                    </span>
                    {/* Single responsive <h1> — was previously split into a
                        desktop-only <h1> (hidden on mobile) + a mobile <h5>,
                        which left mobile with no visible top-level heading and
                        duplicated the title. Mobile keeps the smaller sizing. */}
                    <h1 className="text-secondary-foreground capitalize font-semibold text-lg leading-tight sm:font-bold sm:tracking-tight sm:text-3xl md:text-4xl lg:text-5xl">
                      {blogData?.title}
                    </h1>
                    <DescriptionToggle description={blogSummary} />
                  </div>

                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    {/* Author info */}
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

                    {/* Actions row — Edit/Delete + Like + Share + Tag all in one line */}
                    {blogId && (
                      <div className="flex flex-wrap items-center gap-2 md:ml-auto">
                        <BlogDetailButtons
                          userId={userId ?? undefined}
                          blogId={blogId}
                          status={status}
                        />
                        <BlogLikeButton
                          blogId={blogId}
                          initialLikes={blogData?.likeCount ?? 0}
                          isInitiallyLiked={Boolean(blogData?.isLiked)}
                        />
                        <ShareButton
                          title={blogData?.title ?? ""}
                          url={`${process.env.NEXT_PUBLIC_SERVER_URL}/blog/${slug}`}
                          headerText="Share this blog"
                          shareText="Check out this blog:"
                        />
                        <Badge className="capitalize bg-accent text-accent-foreground text-xs">
                          #{blogData?.tags ?? "general"}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rich-text-container">
                  <RichText
                    content={blogData?.richText}
                    demoteH1
                  />
                </div>
              </div>
            </TracingBeam>

            {blogId && (
              <div className="w-full mt-10">
                <BlogCommentsSection blogId={blogId} />
              </div>
            )}
          </div>

          {/* Right Side — Sticky Table of Contents (portrait), follows scroll
              and stops at the end of the blog content. */}
          <aside className="hidden lg:block lg:w-72 lg:shrink-0 mt-2">
            <BlogTableOfContents
              headings={tocHeadings}
              boundaryId="blog-content-row"
            />
          </aside>
        </div>
      </div>
    </>
  );
};

export default BlogDetails;
