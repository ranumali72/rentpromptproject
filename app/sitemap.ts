import type { MetadataRoute } from "next";
import { PRODUCTS, SERVICES } from "@/app/(mainapp)/business/_data";

// Per-request: ISR baked a stale ~30-URL sitemap into the build artifact.
export const dynamic = "force-dynamic";

const BASE_URL = "https://rentprompts.com";
const STABLE = new Date("2025-01-01");

// Stable lastmod: `new Date()` every revalidation taught crawlers to ignore it.
const STATIC_LASTMOD = STABLE;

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

function toDate(value: unknown, fallback: Date): Date {
  if (typeof value !== "string" && !(value instanceof Date)) return fallback;
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

type UrlEntry = { slug: string; updatedAt?: string };

interface SitemapData {
  products?: UrlEntry[];
  apps?: UrlEntry[];
  blogs?: UrlEntry[];
  courses?: UrlEntry[];
  workshops?: UrlEntry[];
  bounties?: UrlEntry[];
  models?: {
    image?: UrlEntry[];
    video?: UrlEntry[];
    text?: UrlEntry[];
    audio?: UrlEntry[];
  };
  categories?: Array<{ value: string }>;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastmod = new Date();
  const api = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

  // Single, dedicated, untruncated sitemap data source (backend endpoint
  // GET /api/sitemap-data). This replaced 11 separate listing-endpoint fetches
  // whose response shapes (`items` / `data`) did not match the `.docs` the
  // sitemap read — which silently dropped ALL apps, products, blogs, models and
  // bounties from production. The dedicated endpoint returns exactly { slug,
  // updatedAt } per approved/published entity, with no 1000-item cap.
  const data = await fetchSitemapData<SitemapData>(`${api}/api/sitemap-data`);

  const aiApps = data.apps ?? [];
  const bounties = data.bounties ?? [];
  const courses = data.courses ?? [];
  const workshops = data.workshops ?? [];
  const blogs = data.blogs ?? [];
  const imageModels = data.models?.image ?? [];
  const videoModels = data.models?.video ?? [];
  const textModels = data.models?.text ?? [];
  const audioModels = data.models?.audio ?? [];
  const categories = data.categories ?? [];
  const products = data.products ?? [];

  return [
    // Homepage
    { url: BASE_URL, lastModified: STATIC_LASTMOD, priority: 1.0 },

    // Core pages — priority 0.80. NOTE: only canonical, indexable routes belong
    // in a sitemap. Auth utility pages (/sign-in, /sign-up) and non-canonical
    // ?search= query-param URLs are intentionally excluded.
    { url: `${BASE_URL}/pricing`,            lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/community`,          lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/marketplace`,        lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/generate`,           lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/ai-academy`,         lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/blog`,               lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/aboutus`,            lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/contact-us`,         lastModified: STATIC_LASTMOD,  priority: 0.7 },
    { url: `${BASE_URL}/ai-games`,           lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/ai-games/daily-challenge`, lastModified: STATIC_LASTMOD, priority: 0.75 },
    { url: `${BASE_URL}/bounties`,           lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/business`,           lastModified: STATIC_LASTMOD,  priority: 0.8 },
    // NOTE: bare /products is intentionally excluded — it 301-redirects to
    // /marketplace?displayProducts=true (see next.config.js). A sitemap must
    // list final destinations, never redirected URLs.
    { url: `${BASE_URL}/business/products`,  lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/business/services`,  lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/termsandconditions`, lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/privacypolicy`,      lastModified: STATIC_LASTMOD,  priority: 0.8 },
    { url: `${BASE_URL}/bountytandc`,        lastModified: STATIC_LASTMOD,  priority: 0.6 },
    { url: `${BASE_URL}/apidocs`,            lastModified: STATIC_LASTMOD,  priority: 0.7 },

    // Generate sub-pages
    { url: `${BASE_URL}/generate/text`,         lastModified: STATIC_LASTMOD, priority: 0.7 },
    { url: `${BASE_URL}/generate/image`,        lastModified: STATIC_LASTMOD, priority: 0.7 },
    { url: `${BASE_URL}/generate/video`,        lastModified: STATIC_LASTMOD, priority: 0.7 },
    { url: `${BASE_URL}/generate/audio`,        lastModified: STATIC_LASTMOD, priority: 0.7 },
    { url: `${BASE_URL}/generate/ai-chat`,      lastModified: STATIC_LASTMOD, priority: 0.7 },
    { url: `${BASE_URL}/generate/image-arena`,  lastModified: STATIC_LASTMOD, priority: 0.7 },
    { url: `${BASE_URL}/generate/text-arena`,   lastModified: STATIC_LASTMOD, priority: 0.7 },

    // Lower priority static pages
    { url: `${BASE_URL}/refundpolicy`,  lastModified: STATIC_LASTMOD, priority: 0.64 },

    // Dynamic Blog URLs — auto-fetched from CMS
    ...blogs
      .filter((b) => b.slug)
      .map((b) => ({
        url: `${BASE_URL}/blog/${encodeURIComponent(b.slug)}`,
        lastModified: toDate(b.updatedAt, lastmod),
        priority: 0.7 as const,
      })),

    // Dynamic AI App URLs
    ...aiApps
      .filter((a) => a.slug)
      .map((a) => ({
        url: `${BASE_URL}/ai-apps/${encodeURIComponent(a.slug)}`,
        lastModified: toDate(a.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Bounty URLs
    ...bounties
      .filter((b) => b.slug)
      .map((b) => ({
        url: `${BASE_URL}/bounties/${encodeURIComponent(b.slug)}`,
        lastModified: toDate(b.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Academy Course URLs
    ...courses
      .filter((c) => c.slug)
      .map((c) => ({
        url: `${BASE_URL}/ai-academy/course/${encodeURIComponent(c.slug)}`,
        lastModified: toDate(c.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Academy Workshop URLs
    ...workshops
      .filter((w) => w.slug)
      .map((w) => ({
        url: `${BASE_URL}/ai-academy/workshop/${encodeURIComponent(w.slug)}`,
        lastModified: toDate(w.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Image model pages
    ...imageModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/image/${encodeURIComponent(m.slug)}`,
        lastModified: toDate(m.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Video model pages
    ...videoModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/video/${encodeURIComponent(m.slug)}`,
        lastModified: toDate(m.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Text model pages
    ...textModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/text/${encodeURIComponent(m.slug)}`,
        lastModified: toDate(m.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Audio model pages
    ...audioModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/audio/${encodeURIComponent(m.slug)}`,
        lastModified: toDate(m.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Marketplace Product URLs — approvedForSale: 'approved'
    ...products
      .filter((p) => p.slug)
      .map((p) => ({
        url: `${BASE_URL}/product/${encodeURIComponent(p.slug)}`,
        lastModified: toDate(p.updatedAt, lastmod),
        priority: 0.75 as const,
      })),

    // Dynamic Marketplace Category URLs
    ...categories
      .filter((c) => c.value)
      .map((c) => ({
        url: `${BASE_URL}/marketplace/category/${encodeURIComponent(c.value)}`,
        lastModified: STATIC_LASTMOD,
        priority: 0.7 as const,
      })),

    // Static Business Products & Services
    ...PRODUCTS.map((p) => ({
      url: `${BASE_URL}/business/products/${p.slug}`,
      lastModified: STABLE,
      priority: 0.75 as const,
    })),
    ...SERVICES.map((s) => ({
      url: `${BASE_URL}/business/services/${s.slug}`,
      lastModified: STABLE,
      priority: 0.75 as const,
    })),
  ];
}
