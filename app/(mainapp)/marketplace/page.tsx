import { Suspense } from "react";
import { Metadata } from "next";
import fetchUser from "./fetchUser";
import MarketplaceSkeleton from "@/components/MarketplaceSkeleton";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import CrawlableLinks, {
  humanizeSlug,
  type CrawlLink,
} from "@/components/seo/CrawlableLinks";

import { fetchInitialMarketplaceLists } from "@/components/ui/fetchInitialMarketplaceLists";

import { RentPlace } from "./page.islands";

type MarketplaceSearchParams = Record<string, string | string[] | undefined>;

// The grid island, rendered with the first page of each of its reels already
// fetched (see fetchInitialMarketplaceLists). Inside the page's Suspense boundary,
// so the rest of the page streams without waiting for it.
async function MarketplaceGrid({
  user,
  searchParams,
}: {
  user: any;
  searchParams: Promise<MarketplaceSearchParams>;
}) {
  const initialLists = await fetchInitialMarketplaceLists(await searchParams);
  return <RentPlace user={user} initialLists={initialLists} />;
}
// `loading` is rendered on the server even with ssr:false, so it reserves the grid's
// height in the initial HTML. Without it the document had no visible content at all
// (the h1, intro and CrawlableLinks are all sr-only) and the footer painted directly
// under the header until the client chunk mounted.

// Server-side crawl path: the marketplace grid is a client-only island, so we
// render a bounded set of real <a href> links to product + app detail pages in
// the initial HTML. Reuses the cached /api/sitemap-data endpoint (slug-only).
async function fetchCrawlLinks(): Promise<CrawlLink[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/sitemap-data`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const products: Array<{ slug: string }> = data?.products ?? [];
    const apps: Array<{ slug: string }> = data?.apps ?? [];
    // Cap each list so the HTML stays lean; full discovery is via sitemap.xml.
    const productLinks = products.slice(0, 120).map((p) => ({
      href: `/product/${p.slug}`,
      label: humanizeSlug(p.slug),
    }));
    const appLinks = apps.slice(0, 120).map((a) => ({
      href: `/ai-apps/${a.slug}`,
      label: humanizeSlug(a.slug),
    }));
    return [...productLinks, ...appLinks];
  } catch {
    return [];
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("marketplace");
  const imageUrl =
    typeof meta?.metaImage === "string"
      ? meta.metaImage
      : meta?.metaImage?.url ||
        "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";
  if (process.env.SERVER_ENV === "prod") {
    return {
      title: {
        absolute:
          meta?.metaTitle ||
          "Gen AI Marketplace - Discover AI Apps and Assets | Rentprompts",
      },
      description:
        meta?.metaDescription ||
        "The ultimate platform for AI engineers, and creative minds to buy, sell, and monetize AI prompts and applications effortlessly.",
      keywords:
        (typeof meta?.metaKeywords === "string"
          ? meta.metaKeywords.split(",").map((k) => k.trim())
          : meta?.metaKeywords) || "",
      alternates: {
        canonical: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "marketplace"
        }`,
      },
      openGraph: {
        title:
          meta?.metaTitle ||
          "Gen AI Marketplace - Discover AI Apps and Assets | Rentprompts",
        description:
          meta?.metaDescription ||
          "The ultimate platform for AI engineers, and creative minds to buy, sell, and monetize AI prompts and applications effortlessly.",
        url: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "marketplace"
        }`,
        siteName: "Rentprompts",
        images: [
          {
            url: imageUrl,
            alt: "RentPrompts Explore Banner",
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title:
          meta?.metaTitle ||
          "Explore - Discover AI Apps and Assets | Rentprompts",
        description:
          meta?.metaDescription ||
          "The ultimate platform for AI engineers, and creative minds to buy, sell, and monetize AI prompts and applications effortlessly.",
        images: [
          {
            url: imageUrl,
            alt: meta?.metaImage?.alt || "RentPrompts Twitter Banner",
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

export default async function ExplorePage(props: {
  searchParams: Promise<MarketplaceSearchParams>;
}) {
  const [user, crawlLinks] = await Promise.all([
    fetchUser(),
    fetchCrawlLinks(),
  ]);

  return (
    <>
      {/* Crawlable content — the marketplace grid is a client-only island, so the
          page's canonical H1 + intro are rendered here in the server HTML. */}
      <h1 className="sr-only">
        Generative AI Marketplace — Discover AI Apps, Prompts &amp; Digital Assets
      </h1>
      <p className="sr-only">
        Browse and buy AI apps, prompts, images, audio, video and digital
        assets on RentPrompts. The marketplace for AI creators to monetize and
        for builders to discover ready-to-use generative AI tools.
      </p>
      <CrawlableLinks
        heading="Browse AI apps and products"
        links={crawlLinks}
      />
      <Suspense fallback={<MarketplaceSkeleton />}>
        <MarketplaceGrid user={user} searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
