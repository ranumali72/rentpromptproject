/**
 * /blog/rss.xml — RSS 2.0 feed of the newest approved blog posts.
 *
 * Feed readers and aggregators poll feeds to find new articles faster than a
 * sitemap recrawl. Built from the same public, cached getAllBlogs listing the
 * blog page uses (approved posts only), so it can never surface a draft.
 * `content` on that listing is the author's short synopsis, not the article body.
 */
import { buildRssFeed } from "@/lib/seo/rss";
import { SITE_URL, stripHtml } from "@/lib/seo/metadata";

const FEED_SIZE = 50;

type BlogListItem = {
  title?: string;
  slug?: string;
  content?: string;
  tags?: string;
  createdAt?: string;
};

export const revalidate = 1800;

export async function GET() {
  let posts: BlogListItem[];
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getAllBlogs?limit=${FEED_SIZE}&page=1&sortBy=createdAt`,
      { next: { revalidate }, signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) throw new Error(`getAllBlogs responded ${res.status}`);
    const body = await res.json();
    posts = Array.isArray(body?.data) ? body.data : [];
  } catch (error) {
    // A 5xx makes readers retry later; an empty 200 feed would look like every
    // post was deleted.
    console.error("[blog rss] could not load posts:", error);
    return new Response("Feed temporarily unavailable", { status: 503 });
  }

  const xml = buildRssFeed({
    title: "RentPrompts Blog",
    link: `${SITE_URL}/blog`,
    selfLink: `${SITE_URL}/blog/rss.xml`,
    description:
      "Guides and articles on prompting, AI models and building with generative AI, from the RentPrompts community.",
    items: posts
      .filter((post) => post?.slug && post?.title)
      .map((post) => ({
        title: post.title as string,
        link: `${SITE_URL}/blog/${encodeURIComponent(post.slug as string)}`,
        description: stripHtml(post.content ?? "", 300) || undefined,
        pubDate: post.createdAt,
        category: post.tags || undefined,
      })),
  });

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
