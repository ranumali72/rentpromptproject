import { fetchSeoData } from "@/services/seo/fetchSeoData";
import type { Metadata } from "next";
import { imageUrl } from "@/app/utils/metadataforslug";
import { cmsCanonicalPath } from "@/lib/seo/metadata";

const FALLBACK_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

// Same rule as the root layout: only the production deploy is indexable, so a
// staging copy of a page can't be indexed via a stray link.
const ROBOTS: Metadata["robots"] =
  process.env.SERVER_ENV === "prod"
    ? { index: true, follow: true }
    : { index: false, follow: false };

/**
 * Fetches dynamic SEO metadata for a given slug from Payload CMS.
 * `defaultImage` is the page's own share image, used when no admin SEO image is set.
 */
export async function getPageMetadata(
  slug: string,
  defaultTitle?: string,
  defaultDesc?: string,
  pathname?: string,
  defaultImage?: string
): Promise<Metadata> {
  try {
    const meta = await fetchSeoData(slug);
    
    const finalTitle = meta?.metaTitle || defaultTitle || "Default Title | Rentprompts";
    const finalDesc =
      meta?.metaDescription ||
      defaultDesc ||
      "Create, Explore and Monetize AI Apps with Rentprompts.";

    // Admin-set SEO image → the page's own image → brand banner. (The old ternary bound the
    // fallback to the string branch only, so a global-seo doc with metaImage: null — typeof
    // "object" — emitted og:image with no URL at all.)
    const metaImage =
      imageUrl(meta?.metaImage) || imageUrl(defaultImage) || FALLBACK_IMAGE;
    // Only the brand banner is known to be 1200×630; a wrong size hint makes Facebook/LinkedIn
    // crop or letterbox a real image.
    const isFallback = metaImage === FALLBACK_IMAGE;

    const keywords = Array.isArray(meta?.metaKeywords)
      ? meta.metaKeywords.join(", ")
      : typeof meta?.metaKeywords === "string"
      ? meta.metaKeywords
          .split(",")
          .map((k) => k.trim())
          .join(", ")
      : "AI prompts, AI apps, Rentprompts, Generative AI";

    // Root-relative, resolved against metadataBase; a CMS canonical wins.
    const canonical = cmsCanonicalPath(meta?.canonicalURL, pathname || slug);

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
            ...(isFallback ? { width: 1200, height: 630 } : {}),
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
    const canonical = cmsCanonicalPath(undefined, pathname || slug);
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
