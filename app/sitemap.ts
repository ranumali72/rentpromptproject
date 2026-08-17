import type { MetadataRoute } from "next";
import { PRODUCTS, SERVICES } from "@/app/(mainapp)/business/_data";

// Cache the sitemap generation for 10 minutes (ISR)
export const revalidate = 600;

const BASE_URL = "https://rentprompts.com";
const STABLE = new Date("2025-01-01");

async function safeFetch<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return fallback;
    return res.json();
  } catch {
    return fallback;
  }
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
  const data = await safeFetch<SitemapData>(`${api}/api/sitemap-data`, {});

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
    { url: BASE_URL, lastModified: lastmod, priority: 1.0 },

    // Core pages — priority 0.80. NOTE: only canonical, indexable routes belong
    // in a sitemap. Auth utility pages (/sign-in, /sign-up) and non-canonical
    // ?search= query-param URLs are intentionally excluded.
    { url: `${BASE_URL}/pricing`,            lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/community`,          lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/marketplace`,        lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/generate`,           lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/ai-academy`,         lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/blog`,               lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/aboutus`,            lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/contact-us`,         lastModified: lastmod,  priority: 0.7 },
    { url: `${BASE_URL}/ai-games`,           lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/ai-games/daily-challenge`, lastModified: lastmod, priority: 0.75 },
    { url: `${BASE_URL}/bounties`,           lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/business`,           lastModified: lastmod,  priority: 0.8 },
    // NOTE: bare /products is intentionally excluded — it 301-redirects to
    // /marketplace?displayProducts=true (see next.config.js). A sitemap must
    // list final destinations, never redirected URLs.
    { url: `${BASE_URL}/business/products`,  lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/business/services`,  lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/termsandconditions`, lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/privacypolicy`,      lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/bountytandc`,        lastModified: lastmod,  priority: 0.6 },
    { url: `${BASE_URL}/apidocs`,            lastModified: lastmod,  priority: 0.7 },

    // Generate sub-pages
    { url: `${BASE_URL}/generate/text`,         lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/image`,        lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/video`,        lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/audio`,        lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/ai-chat`,      lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/image-arena`,  lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/text-arena`,   lastModified: lastmod, priority: 0.7 },

    // Lower priority static pages
    { url: `${BASE_URL}/refundpolicy`,  lastModified: lastmod, priority: 0.64 },

    // Dynamic Blog URLs — auto-fetched from CMS
    ...blogs
      .filter((b) => b.slug)
      .map((b) => ({
        url: `${BASE_URL}/blog/${encodeURIComponent(b.slug)}`,
        lastModified: b.updatedAt ? new Date(b.updatedAt) : lastmod,
        priority: 0.7 as const,
      })),

    // Dynamic AI App URLs
    ...aiApps
      .filter((a) => a.slug)
      .map((a) => ({
        url: `${BASE_URL}/ai-apps/${encodeURIComponent(a.slug)}`,
        lastModified: a.updatedAt ? new Date(a.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Bounty URLs
    ...bounties
      .filter((b) => b.slug)
      .map((b) => ({
        url: `${BASE_URL}/bounties/${encodeURIComponent(b.slug)}`,
        lastModified: b.updatedAt ? new Date(b.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Academy Course URLs
    ...courses
      .filter((c) => c.slug)
      .map((c) => ({
        url: `${BASE_URL}/ai-academy/course/${encodeURIComponent(c.slug)}`,
        lastModified: c.updatedAt ? new Date(c.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Academy Workshop URLs
    ...workshops
      .filter((w) => w.slug)
      .map((w) => ({
        url: `${BASE_URL}/ai-academy/workshop/${encodeURIComponent(w.slug)}`,
        lastModified: w.updatedAt ? new Date(w.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Image model pages
    ...imageModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/image/${encodeURIComponent(m.slug)}`,
        lastModified: m.updatedAt ? new Date(m.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Video model pages
    ...videoModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/video/${encodeURIComponent(m.slug)}`,
        lastModified: m.updatedAt ? new Date(m.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Text model pages
    ...textModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/text/${encodeURIComponent(m.slug)}`,
        lastModified: m.updatedAt ? new Date(m.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Generate — Audio model pages
    ...audioModels
      .filter((m) => m.slug)
      .map((m) => ({
        url: `${BASE_URL}/generate/audio/${encodeURIComponent(m.slug)}`,
        lastModified: m.updatedAt ? new Date(m.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Marketplace Product URLs — approvedForSale: 'approved'
    ...products
      .filter((p) => p.slug)
      .map((p) => ({
        url: `${BASE_URL}/product/${encodeURIComponent(p.slug)}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Marketplace Category URLs
    ...categories
      .filter((c) => c.value)
      .map((c) => ({
        url: `${BASE_URL}/marketplace/category/${encodeURIComponent(c.value)}`,
        lastModified: lastmod,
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
