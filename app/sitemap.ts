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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastmod = new Date();
  const api = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

  // Parallel fetch all dynamic collections
  const [
    aiAppsData,
    bountiesData,
    coursesData,
    workshopsData,
    blogsData,
    imageModelsData,
    videoModelsData,
    textModelsData,
    audioModelsData,
    categoriesData,
    productsData,
  ] = await Promise.all([
    // AI Apps — public endpoint, already filters status: 'approved' internally
    safeFetch<{ docs: Array<{ slug: string }> }>(
      `${api}/api/rapps/get-all-apps?limit=1000`,
      { docs: [] }
    ),
    // Bounties — custom endpoint already filters approved + completed by default
    safeFetch<{ docs?: Array<{ slug?: string; id?: string; updatedAt?: string }>; bounties?: Array<{ slug?: string; id?: string; updatedAt?: string }> }>(
      `${api}/api/bounties/getAllBounty?limit=1000&depth=0`,
      { docs: [] }
    ),
    // Courses — status: 'approved'
    safeFetch<{ docs: Array<{ slug?: string; id?: string; updatedAt?: string }> }>(
      `${api}/api/courses?limit=1000&depth=0&where[status][equals]=approved`,
      { docs: [] }
    ),
    // Workshops — status: 'published' (explicit filter + access control both enforce this)
    safeFetch<{ docs: Array<{ slug?: string; id?: string; updatedAt?: string }> }>(
      `${api}/api/workshops?limit=1000&depth=0&where[status][equals]=published`,
      { docs: [] }
    ),
    // Blogs — custom endpoint already filters status: 'approved'
    safeFetch<{ docs: Array<{ slug: string; updatedAt?: string }> }>(
      `${api}/api/blogs/getAllBlogs?limit=1000`,
      { docs: [] }
    ),
    // Image models — custom endpoint already filters status: 'approved'
    safeFetch<{ docs: Array<{ slug: string; updatedAt?: string }> }>(
      `${api}/api/models/getAllModel?type=image&limit=500`,
      { docs: [] }
    ),
    // Video models — custom endpoint already filters status: 'approved'
    safeFetch<{ docs: Array<{ slug: string; updatedAt?: string }> }>(
      `${api}/api/models/getAllModel?type=video&limit=500`,
      { docs: [] }
    ),
    // Text models — custom endpoint already filters status: 'approved'
    safeFetch<{ docs: Array<{ slug: string; updatedAt?: string }> }>(
      `${api}/api/models/getAllModel?type=text&limit=500`,
      { docs: [] }
    ),
    // Audio models — custom endpoint already filters status: 'approved'
    safeFetch<{ docs: Array<{ slug: string; updatedAt?: string }> }>(
      `${api}/api/models/getAllModel?type=audio&limit=500`,
      { docs: [] }
    ),
    // Categories — admin-managed, no status gate
    safeFetch<{ result?: { docs: Array<{ value: string }> } }>(
      `${api}/api/category/category-data`,
      { result: { docs: [] } }
    ),
    // Marketplace Products — public endpoint, already filters approvedForSale: 'approved' internally
    safeFetch<{ docs: Array<{ slug: string; updatedAt?: string }> }>(
      `${api}/api/products/get-all-products?limit=1000`,
      { docs: [] }
    ),
  ]);

  const aiApps = (aiAppsData.docs ?? []) as Array<{ slug: string }>;
  const bounties = (bountiesData.docs ?? bountiesData.bounties ?? []) as Array<{ slug?: string; id?: string; updatedAt?: string }>;
  const courses = coursesData.docs ?? [];
  const workshops = workshopsData.docs ?? [];
  const blogs = blogsData.docs ?? [];
  const imageModels = imageModelsData.docs ?? [];
  const videoModels = videoModelsData.docs ?? [];
  const textModels = textModelsData.docs ?? [];
  const audioModels = audioModelsData.docs ?? [];
  const categories = categoriesData.result?.docs ?? [];
  const products = productsData.docs ?? [];

  return [
    // Homepage
    { url: BASE_URL, lastModified: lastmod, priority: 1.0 },

    // Core pages — priority 0.80
    { url: `${BASE_URL}/pricing`,            lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/community`,          lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/marketplace`,        lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/generate`,           lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/ai-academy`,         lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/blog`,               lastModified: lastmod,  priority: 0.8 },
    { url: `${BASE_URL}/aboutus`,            lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/contact-us`,         lastModified: STABLE,   priority: 0.7 },
    { url: `${BASE_URL}/ai-games`,           lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/bounties`,           lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/business`,           lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/products`,           lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/business/products`,  lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/business/services`,  lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/termsandconditions`, lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/privacypolicy`,      lastModified: STABLE,   priority: 0.8 },
    { url: `${BASE_URL}/bountytandc`,        lastModified: STABLE,   priority: 0.6 },
    { url: `${BASE_URL}/apidocs`,            lastModified: lastmod,  priority: 0.7 },
    { url: `${BASE_URL}/sign-in`,            lastModified: lastmod,  priority: 0.8 },

    // Generate sub-pages
    { url: `${BASE_URL}/generate/text`,         lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/image`,        lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/video`,        lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/audio`,        lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/ai-chat`,      lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/image-arena`,  lastModified: lastmod, priority: 0.7 },
    { url: `${BASE_URL}/generate/text-arena`,   lastModified: lastmod, priority: 0.7 },

    // Lower priority static pages
    { url: `${BASE_URL}/sign-up`,       lastModified: lastmod, priority: 0.64 },
    { url: `${BASE_URL}/refundpolicy`,  lastModified: STABLE,  priority: 0.64 },

    // SEO search pages
    { url: `${BASE_URL}/generate/text?search=GPT-4o`,                  lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/generate/image/nano-banana`,                    lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/generate/image/gemini-25-flash`,                lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/generate/image/flux-kontext-max`,               lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/generate/video/wan-2-2-t2v-480p-fast`,         lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/generate/video/veo-3-fast`,                     lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/marketplace?search=best-prompts`,               lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/marketplace?search=ai-art-apps`,                lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/marketplace?search=veo3-prompts`,               lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/marketplace?search=sora2-prompts`,              lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/marketplace?search=marketing-agents`,           lastModified: lastmod, priority: 0.8 },
    { url: `${BASE_URL}/marketplace?search=photography-prompts`,        lastModified: lastmod, priority: 0.8 },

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
        lastModified: lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Bounty URLs
    ...bounties
      .filter((b) => b.slug || b.id)
      .map((b) => ({
        url: `${BASE_URL}/bounties/${encodeURIComponent(b.slug || b.id!)}`,
        lastModified: b.updatedAt ? new Date(b.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Academy Course URLs
    ...courses
      .filter((c) => c.slug || c.id)
      .map((c) => ({
        url: `${BASE_URL}/ai-academy/course/${encodeURIComponent(c.slug || c.id!)}`,
        lastModified: c.updatedAt ? new Date(c.updatedAt) : lastmod,
        priority: 0.75 as const,
      })),

    // Dynamic Academy Workshop URLs
    ...workshops
      .filter((w) => w.slug || w.id)
      .map((w) => ({
        url: `${BASE_URL}/ai-academy/workshop/${encodeURIComponent(w.slug || w.id!)}`,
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
