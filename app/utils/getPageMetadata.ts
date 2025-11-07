import { fetchSeoData } from "@/services/seo/fetchSeoData";
import type { Metadata } from "next";

/**
 * Fetches dynamic SEO metadata for a given slug from Payload CMS.
 */
export async function getPageMetadata(slug: string): Promise<Metadata> {
  try {
    const meta = await fetchSeoData(slug);
    if (!meta) {
      return null;
    }
    const metaImage =
      typeof meta.metaImage === "object"
        ? meta.metaImage?.url
        : meta.metaImage ||
          "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

    const keywords = Array.isArray(meta.metaKeywords)
      ? meta.metaKeywords.join(", ")
      : typeof meta.metaKeywords === "string"
      ? meta.metaKeywords
          .split(",")
          .map((k) => k.trim())
          .join(", ")
      : "AI prompts, AI apps, Rentprompts, Generative AI";

    return {
      title: meta.metaTitle || "Default Title | Rentprompts",
      description:
        meta.metaDescription ||
        "Create, Explore and Monetize AI Apps with Rentprompts.",
      keywords,
      alternates: {
        canonical:
          `${process.env.NEXT_PUBLIC_SERVER_URL}/${meta?.canonicalURL} ` ||
          "https://rentprompts.com",
      },
      openGraph: {
        title: meta.metaTitle || "Rentprompts",
        description:
          meta.metaDescription ||
          "Create, Explore and Monetize AI Apps with Rentprompts.",
        url:
          `${process.env.NEXT_PUBLIC_SERVER_URL}/${meta?.canonicalURL}` ||
          "https://rentprompts.com",
        siteName: "Rentprompts",
        images: [
          {
            url: metaImage,
            width: 1200,
            height: 630,
            alt: meta.metaTitle || "Rentprompts - Generative AI Marketplace",
          },
        ],
        locale: "en_US",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: meta.metaTitle,
        description: meta.metaDescription,
        images: [metaImage],
        site: "@rentprompt",
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
      robots: { index: true, follow: true },
    };
  } catch (err) {
    console.error("Error fetching SEO metadata:", err);
    return {
      title: "Rentprompts | Generative AI Marketplace",
      description:
        "Explore AI apps, prompts, and automation tools at Rentprompts.",
    };
  }
}
