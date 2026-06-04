import type { MetadataRoute } from "next";
import blogData from "@/components/Blogs/Blog.json";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = "https://rentprompts.com";
  // Use current date for lastModified
  const lastmod = new Date();

  // Fetch AI apps dynamically
  let aiApps: Array<{ slug: string }> = [];
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps?limit=1000`,
      {
        next: { revalidate: 3600 }, // Cache for 1 hour
      }
    );
    if (response.ok) {
      const data = await response.json();
      aiApps = data.docs || [];
    }
  } catch (error) {
    console.error("Error fetching AI apps for sitemap:", error);
  }

  return [
    // Homepage (priority 1.00)
    {
      url: url,
      lastModified: lastmod,
      priority: 1.0,
    },

    // Priority 0.80 pages
    {
      url: `${url}/sign-in?from=%2Fdashboard`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/pricing`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/profile`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/notifications`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/sign-in?from=%2Fdashboard%2Fmy-assets`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/purchases`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/payout`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/community`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/marketplace`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/generate`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/ai-academy`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/blog`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/aboutus`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/contact-us`,
      lastModified: lastmod,
      priority: 0.7,
    },
    {
      url: `${url}/sign-in`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/generate/text?search=GPT-4o`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/generate/image/nano-banana`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/generate/image/gemini-25-flash`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/generate/image/flux-kontext-max`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/generate/video/wan-2-2-t2v-480p-fast`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/generate/video/veo-3-fast`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/marketplace?search=best-prompts`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/marketplace?search=ai-art-apps`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/marketplace?search=veo3-prompts`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/marketplace?search=sora2-prompts`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/marketplace?search=marketing-agents`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/marketplace?search=photography-prompts`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/termsandconditions`,
      lastModified: lastmod,
      priority: 0.8,
    },
    {
      url: `${url}/privacypolicy`,
      lastModified: lastmod,
      priority: 0.8,
    },

    // Priority 0.64 pages
    {
      url: `${url}/sign-up`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/forgot-password`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/purchases?type=assets`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/purchases?type=course`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/generate/video`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/generate/text`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/generate/image`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/generate/audio`,
      lastModified: lastmod,
      priority: 0.64,
    },
    {
      url: `${url}/refundpolicy`,
      lastModified: lastmod,
      priority: 0.64,
    },

    // Dynamic Blog URLs (priority 0.70)
    ...blogData.blogs.map((blog) => ({
      url: `${url}/blog/${blog.slug}`,
      lastModified: lastmod,
      priority: 0.7,
    })),

    // Dynamic AI App URLs (priority 0.75)
    ...aiApps.map((app) => ({
      url: `${url}/ai-apps/${app.slug}`,
      lastModified: lastmod,
      priority: 0.75,
    })),
  ];
}