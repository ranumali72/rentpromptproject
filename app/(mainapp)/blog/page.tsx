import React, { Suspense } from "react";
import Container from "@/components/ui/container";
import dynamic from "next/dynamic";
import { Metadata } from "next";
import BlogChild from "./components/BlogChild";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import { jsonLdHtml } from "@/app/utils/jsonLd";
import CrawlableLinks, {
  humanizeSlug,
  type CrawlLink,
} from "@/components/seo/CrawlableLinks";

// Server-side crawl path: the blog list hydrates client-side, so render real
// <a href> links to every post in the initial HTML (from cached /api/sitemap-data).
async function fetchBlogCrawlLinks(): Promise<CrawlLink[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/sitemap-data`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const blogs: Array<{ slug: string }> = data?.blogs ?? [];
    return blogs.slice(0, 300).map((b) => ({
      href: `/blog/${b.slug}`,
      label: humanizeSlug(b.slug),
    }));
  } catch {
    return [];
  }
}

type DynamicSquareBackgroundProps = {
  buttonHref: string;
  buttonHref1: string;
  buttonText: string;
  buttonText1: string;
  description: string;
  tag: string;
  title: string;
  image: string;
  image1: string;
  className?: string;
};

const DynamicSquareBackground = dynamic<DynamicSquareBackgroundProps>(
  () => import("@/components/landingWiget"),
  { ssr: false }
);

export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("blog");
  if (process.env.SERVER_ENV === "prod") {
    return {
      title: {
        absolute:
          meta?.metaTitle || "Blogs - Insights on Generative AI | Rentprompts",
      },
      keywords: (Array.isArray(meta?.metaKeywords) &&
        meta.metaKeywords.length > 0 &&
        meta.metaKeywords.map((kw: string) => kw.trim())) || [
        "Generative AI Blogs",
        "AI Insights",
        "RentPrompts Blogs",
        "AI News",
        "AI Tools Reviews",
        "AI Marketplace Updates",
        "Generative AI Articles",
      ],
      alternates: {
        canonical: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "blog"
        }`,
      },
      description:
        meta?.metaDescription ||
        "Explore our latest blogs on Generative AI, AI tools, marketplace updates, and more on RentPrompts.",
      openGraph: {
        title:
          meta?.metaTitle || "Blogs - Insights on Generative AI | Rentprompts",
        description:
          meta?.metaDescription ||
          "Stay informed with our latest blogs on Generative AI tools, AI marketplace trends, and creative AI innovations.",
        url: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "blog"
        }`,
        siteName: "Rentprompts",
        images: [
          {
            url:
              meta?.metaImage?.url ||
              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
            alt:
              meta?.metaImage?.alt || "Rentprompts - Generative AI Marketplace",
          },
        ],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title:
          meta?.metaTitle || "Blogs - Insights on Generative AI | Rentprompts",
        description:
          meta?.metaDescription ||
          "Discover our latest insights and updates on AI tools and the Generative AI marketplace.",
        images: [
          {
            url: meta?.metaImage?.url || "",
            alt: meta?.metaTitle || "",
          },
        ],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
      robots: {
        index: true,
        follow: true,
      },
    };
  } else {
    return {};
  }
}

const App = async () => {
  const blogLinks = await fetchBlogCrawlLinks();

  // Invisible ItemList structured data so search/AI engines see this as a blog
  // archive of individual posts (reuses the links already fetched above — no
  // extra request, no UI). Capped to keep the HTML lean.
  const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com";
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "RentPrompts Blog — Generative AI Insights, Tools & Tutorials",
    url: `${siteUrl}/blog`,
    numberOfItems: blogLinks.length,
    itemListElement: blogLinks.slice(0, 100).map((link, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}${link.href}`,
      name: link.label,
    })),
  };

  return (
    <Container>
      {blogLinks.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdHtml(itemListJsonLd) }}
        />
      )}
      {/* Page-defining H1 (the visible title lives inside the client widget below,
          so this server-rendered, sr-only H1 guarantees one crawlable heading). */}
      <h1 className="sr-only">
        RentPrompts Blog — Generative AI Insights, Tools &amp; Tutorials
      </h1>
      <CrawlableLinks heading="All blog posts" links={blogLinks} />
      <section className="w-full rounded-md overflow-hidden max-w-full relative">
        <Suspense
          fallback={<div className="h-96 w-full bg-gray-200 animate-pulse" />}
        >
          <DynamicSquareBackground
            buttonHref="/dashboard/create/blog"
            buttonHref1="https://discord.gg/kPkYbzMvN3"
            buttonText="CREATE BLOG"
            buttonText1="JOIN DISCORD"
            description="Explore Blogs for expert insights on AI applications, prompt optimization, and the latest trends in Artificial Intelligence!"
            tag="Blogs"
            title="Learn, grow and share with RentPrompts Blog and Stay ahead in the AI revolution"
            image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/generate_banner.webp`}
            image1=""
            className="px-0"
          />
        </Suspense>
      </section>
      <Suspense
        fallback={<div className="h-64 w-full bg-gray-200 animate-pulse" />}
      >
        <BlogChild />
      </Suspense>
    </Container>
  );
};

export default App;
