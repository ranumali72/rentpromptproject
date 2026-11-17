import { Metadata } from "next";
import { stripHtml } from "@/lib/utils";

const FALLBACK_BLOG_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

// Only runs in prod (see early return), so the canonical host is known.
const SITE_URL = "https://rentprompts.com";

// Google truncates near 160; leave room for the ellipsis.
const META_DESCRIPTION_MAX = 155;

/**
 * A usable image URL from an upload field in any of the shapes the APIs return: a URL string,
 * a populated `{ url }` doc, or — at depth 0 — a bare media id, which is NOT a URL and must be
 * skipped (it would otherwise be emitted as og:image="6650ab…").
 */
export function imageUrl(v: unknown): string | undefined {
  const s = typeof v === "string" ? v : (v as { url?: unknown } | null)?.url;
  if (typeof s !== "string") return undefined;
  const t = s.trim();
  return /^https?:\/\//i.test(t) || t.startsWith("/") ? t : undefined;
}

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
    // Each content type keeps its cover in a different field; the first real one wins and the
    // brand banner is only used when the item truly has no image of its own.
    const img =
      imageUrl(data?.meta?.image) ||
      imageUrl(data?.images?.[0]?.image) ||
      // Some slug APIs flatten images to `{ url }` (see product page) — accept both shapes.
      imageUrl(data?.images?.[0]) ||
      // AI models (/generate/{image,video,audio,text}/[slug]) — flattened to a URL string by
      // /api/models/getBySlug.
      imageUrl(data?.modelImage) ||
      // Courses / workshops (/api/courses/public, /api/workshops/public/by-slug).
      imageUrl(data?.courseThumbnailImage) ||
      imageUrl(data?.thumbnail) ||
      imageUrl(data?.bannerImage) ||
      FALLBACK_BLOG_IMAGE;

    // Canonicalise on the resolved slug, not the request slug (case/history). Callers pass
    // `type` both as "ai-apps" and "/ai-academy/course" — strip slashes so the URL never
    // becomes "https://rentprompts.com//ai-academy/...".
    const canonicalSlug =
      (typeof data?.slug === "string" && data.slug) || slug;
    const path = `/${type.replace(/^\/+|\/+$/g, "")}/${encodeURIComponent(canonicalSlug)}`;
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
