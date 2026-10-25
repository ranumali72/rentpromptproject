import { fetchSeoData } from "@/services/seo/fetchSeoData";
import type { Metadata } from "next";

// Same rule as the root layout: only the production deploy is indexable, so a
// staging copy of a page can't be indexed via a stray link.
const ROBOTS: Metadata["robots"] =
  process.env.SERVER_ENV === "prod"
    ? { index: true, follow: true }
    : { index: false, follow: false };

/**
 * Fetches dynamic SEO metadata for a given slug from Payload CMS.
 */
export async function getPageMetadata(
  slug: string,
  defaultTitle?: string,
  defaultDesc?: string,
  pathname?: string
): Promise<Metadata> {
  try {
    const meta = await fetchSeoData(slug);
    
    const finalTitle = meta?.metaTitle || defaultTitle || "Default Title | Rentprompts";
    const finalDesc =
      meta?.metaDescription ||
      defaultDesc ||
      "Create, Explore and Monetize AI Apps with Rentprompts.";

    const metaImage =
      typeof meta?.metaImage === "object"
        ? meta.metaImage?.url
        : meta?.metaImage ||
          "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

    const keywords = Array.isArray(meta?.metaKeywords)
      ? meta.metaKeywords.join(", ")
      : typeof meta?.metaKeywords === "string"
      ? meta.metaKeywords
          .split(",")
          .map((k) => k.trim())
          .join(", ")
      : "AI prompts, AI apps, Rentprompts, Generative AI";

    const baseServerUrl = process.env.NEXT_PUBLIC_SERVER_URL || "https://rentprompts.com";
    let canonical = "";
    if (meta?.canonicalURL) {
      canonical = `${baseServerUrl}/${meta.canonicalURL}`.trim();
    } else if (pathname) {
      canonical = `${baseServerUrl}${pathname}`.trim();
    } else {
      canonical = `${baseServerUrl}/${slug}`.trim();
    }

    return {
      title: finalTitle,
      description: finalDesc,
      keywords,
      alternates: {
        canonical,
      },
      openGraph: {
        title: finalTitle,
        description: finalDesc,
        url: canonical,
        siteName: "Rentprompts",
        images: [
          {
            url: metaImage,
            width: 1200,
            height: 630,
            alt: finalTitle,
          },
        ],
        locale: "en_US",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: finalTitle,
        description: finalDesc,
        images: [metaImage],
        site: "@rentprompt",
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
      robots: ROBOTS,
    };
  } catch (err) {
    console.error("Error fetching SEO metadata:", err);
    const baseServerUrl = process.env.NEXT_PUBLIC_SERVER_URL || "https://rentprompts.com";
    const canonical = `${baseServerUrl}${pathname || "/" + slug}`;
    return {
      title: defaultTitle || "Rentprompts | Generative AI Marketplace",
      description:
        defaultDesc ||
        "Explore AI apps, prompts, and automation tools at Rentprompts.",
      alternates: {
        canonical,
      },
      robots: ROBOTS,
    };
  }
}
