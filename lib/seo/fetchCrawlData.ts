import { cache } from "react";
import type { SitemapData } from "@/lib/seo/sitemapEntries";

/**
 * The slug lists behind the sitemap (backend GET /api/sitemap-data: approved or
 * published records only, slug + updatedAt). Pages use it to render crawlable
 * links for client-only listings. Shared by every caller in a request and cached
 * for an hour; null on any failure so a slow or flaky API never breaks a page,
 * it just renders without the link list.
 */
export const fetchCrawlData = cache(async (): Promise<SitemapData | null> => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/sitemap-data`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500) },
    );
    if (!res.ok) return null;
    return (await res.json()) as SitemapData;
  } catch {
    return null;
  }
});
