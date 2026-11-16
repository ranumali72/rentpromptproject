import { Metadata } from "next";
import { stripHtml } from "@/lib/utils";

const FALLBACK_BLOG_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

// Only runs in prod (see early return), so the canonical host is known.
const SITE_URL = "https://rentprompts.com";

// Google truncates near 160; leave room for the ellipsis.
const META_DESCRIPTION_MAX = 155;

export async function generatePageMetadata({
  data,
  type,
  slug,
}: {
  data: any;
  type: string;
  slug: string;
}): Promise<Metadata> {
  if (process.env.SERVER_ENV !== "prod") {
    return {
      title: "Preview Mode | Rentprompts Studio",
      description: "SEO metadata is disabled outside production.",
      robots: { index: false, follow: false },
    };
  }
  try {
    const img =
      data?.meta?.image?.url ||
      data?.images?.[0]?.image?.url ||
      // Some slug APIs flatten images to `{ url }` (see product page) — accept both shapes.
      data?.images?.[0]?.url ||
      FALLBACK_BLOG_IMAGE;

    // Canonicalise on the resolved slug, not the request slug (case/history).
    const canonicalSlug =
      (typeof data?.slug === "string" && data.slug) || slug;
    const path = `/${type}/${encodeURIComponent(canonicalSlug)}`;
    const url = `${SITE_URL}${path}`;

    // Omit the key entirely so the layout default applies (was a literal " ").
    const title: string | undefined =
      data?.meta?.title || data?.title || data?.name || undefined;

    // Creator-authored rich text — strip markup and cap before it hits meta tags.
    const description =
      stripHtml(
        data?.meta?.description ||
          data?.excerpt ||
          data?.description ||
          data?.content ||
          "",
        META_DESCRIPTION_MAX,
      ) || `Explore ${title ?? "generative AI apps and prompts"} on RentPrompts.`;

    return {
      ...(title ? { title } : {}),
      description,
      alternates: {
        canonical: path,
      },
      openGraph: {
        ...(title ? { title } : {}),
        description,
        url,
        siteName: "Rentprompt.com",
        images: [img],
      },
      twitter: {
        ...(title ? { title } : {}),
        description,
        images: [img],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    };
  } catch (error) {
    return {
      title: `${type} Not Found`,
      description: `The requested ${type} could not be found.`,
    };
  }
}
