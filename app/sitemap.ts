import type { MetadataRoute } from "next";
import { PRODUCTS, SERVICES } from "@/app/(mainapp)/business/_data";
import {
  buildSitemapEntries,
  type SitemapData,
} from "@/lib/seo/sitemapEntries";

// Per-request: ISR baked a stale ~30-URL sitemap into the build artifact.
export const dynamic = "force-dynamic";

// Throws rather than publishing a 30-URL sitemap; a 5xx makes crawlers retry.
async function fetchSitemapData<T>(url: string): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { next: { revalidate: 300 } });
      if (!res.ok) throw new Error(`sitemap-data responded ${res.status}`);
      return (await res.json()) as T;
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(
    `[sitemap] could not load ${url}: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`,
  );
}

// Only canonical, indexable routes belong here — final destinations, never
// redirected URLs:
//  - /sign-in and /sign-up are utility pages (noindex), so they are left out.
//  - bare /products 301s to /marketplace?displayProducts=true.
//  - /generate/{text,image,video,audio} redirect to /generate/models/<type>,
//    so the destinations are listed instead.
// No lastModified: these pages carry no reliable modification date, and an
// invented one trains crawlers to ignore the field.
const STATIC_PATHS: Array<{ path: string; priority: number }> = [
  { path: "/pricing", priority: 0.8 },
  { path: "/community", priority: 0.8 },
  { path: "/marketplace", priority: 0.8 },
  { path: "/generate", priority: 0.8 },
  { path: "/ai-academy", priority: 0.8 },
  { path: "/blog", priority: 0.8 },
  { path: "/aboutus", priority: 0.8 },
  { path: "/contact-us", priority: 0.7 },
  { path: "/ai-games", priority: 0.8 },
  { path: "/ai-games/daily-challenge", priority: 0.75 },
  { path: "/bounties", priority: 0.8 },
  { path: "/business", priority: 0.8 },
  { path: "/business/products", priority: 0.8 },
  { path: "/business/services", priority: 0.8 },
  { path: "/termsandconditions", priority: 0.8 },
  { path: "/privacypolicy", priority: 0.8 },
  { path: "/bountytandc", priority: 0.6 },
  { path: "/apidocs", priority: 0.7 },
  { path: "/generate/models", priority: 0.7 },
  { path: "/generate/models/text", priority: 0.7 },
  { path: "/generate/models/image", priority: 0.7 },
  { path: "/generate/models/video", priority: 0.7 },
  { path: "/generate/models/audio", priority: 0.7 },
  { path: "/generate/ai-chat", priority: 0.7 },
  { path: "/generate/image-arena", priority: 0.7 },
  { path: "/generate/text-arena", priority: 0.7 },
  { path: "/refundpolicy", priority: 0.64 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const api = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

  // Single, dedicated, untruncated data source (backend GET /api/sitemap-data):
  // exactly { slug, updatedAt } per approved/published entity, no item cap.
  const data = await fetchSitemapData<SitemapData>(`${api}/api/sitemap-data`);

  return buildSitemapEntries(data, STATIC_PATHS, [
    ...PRODUCTS.map((p) => `/business/products/${p.slug}`),
    ...SERVICES.map((s) => `/business/services/${s.slug}`),
  ]);
}
