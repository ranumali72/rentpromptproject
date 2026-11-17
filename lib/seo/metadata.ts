// Pure SEO metadata builders. Keep this file free of runtime imports and of the
// `@/` alias so node:test can load it directly (tests/seo/metadata.test.mjs).
import type { Metadata } from "next";

export const SITE_URL = "https://rentprompts.com";

// Google truncates near 160; leave room for the ellipsis.
export const META_DESCRIPTION_MAX = 155;

const FALLBACK_OG_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

// Product descriptions are stored as raw HTML in a plain textarea (sellers are
// told they "can use markup"). Meta/OG/Twitter descriptions and JSON-LD need
// plain text, so strip tags, collapse whitespace, and cap to a sane length —
// otherwise platforms render the literal <p>/<br> markup in share previews.
export const stripHtml = (html: string, maxLength?: number): string => {
  if (!html) return "";
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

  if (!maxLength || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
};

/**
 * A usable image URL from an upload field in any of the shapes the APIs return:
 * a URL string, a populated `{ url }` doc, or (at depth 0) a bare media id, which
 * is NOT a URL and must be skipped (it would otherwise be emitted as
 * og:image="6650ab…").
 */
export function imageUrl(v: unknown): string | undefined {
  const s = typeof v === "string" ? v : (v as { url?: unknown } | null)?.url;
  if (typeof s !== "string") return undefined;
  const t = s.trim();
  return /^https?:\/\//i.test(t) || t.startsWith("/") ? t : undefined;
}

/** Metadata for a URL that must stay out of the index (404s, utility pages). */
export const NOINDEX: Pick<Metadata, "robots"> = {
  robots: { index: false, follow: false },
};

/** "/ai-academy/course/", "ai-academy/course" → "ai-academy/course". */
export function normalizeSegment(value: string): string {
  return value.replace(/^\/+|\/+$/g, "");
}

/**
 * Root-relative canonical path for a listing page whose canonical can be set in
 * the CMS (global-seo `canonicalURL`). Editors have typed bare segments
 * ("blog"), slashed ones ("/blog/") and full URLs; all of them resolve to one
 * "/blog" path that Next resolves against metadataBase. A full URL on any other
 * host is ignored — a canonical can't hand this page's ranking to another site.
 */
export function cmsCanonicalPath(
  canonicalURL: unknown,
  fallback: string,
): string {
  let value = typeof canonicalURL === "string" ? canonicalURL.trim() : "";
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      value = url.hostname === new URL(SITE_URL).hostname ? url.pathname : "";
    } catch {
      value = "";
    }
  }
  const segment = normalizeSegment(value) || normalizeSegment(fallback);
  return segment ? `/${segment}` : "/";
}

export interface DetailMetadataInput {
  /** The published CMS record, or null/undefined when it does not exist. */
  data: any;
  /** Route prefix, e.g. "ai-apps" or "/ai-academy/course" (slashes tolerated). */
  type: string;
  /** The slug from the request URL; the record's own slug wins when present. */
  slug: string;
  /** Only the production deploy is indexable. */
  isProd: boolean;
  ogType?: "website" | "article";
}

export function buildDetailMetadata({
  data,
  type,
  slug,
  isProd,
  ogType = "website",
}: DetailMetadataInput): Metadata {
  if (!isProd) {
    return {
      title: "Preview Mode | Rentprompts Studio",
      description: "SEO metadata is disabled outside production.",
      robots: { index: false, follow: false },
    };
  }

  const prefix = normalizeSegment(type);

  // No record: never emit a canonical (it would bless a made-up URL) or a
  // generic indexable page.
  if (!data || typeof data !== "object") {
    return {
      title: "Not found",
      description: "The page you requested could not be found.",
      ...NOINDEX,
    };
  }

  // Each content type keeps its cover in a different field; the first real one
  // wins and the brand banner is used only when the item has no image of its own.
  const img =
    imageUrl(data?.meta?.image) ||
    imageUrl(data?.images?.[0]?.image) ||
    // Some slug APIs flatten images to `{ url }` (see product page).
    imageUrl(data?.images?.[0]) ||
    // AI models (/generate/{image,video,audio,text}/[slug]), flattened to a URL
    // string by /api/models/getBySlug.
    imageUrl(data?.modelImage) ||
    // Courses / workshops.
    imageUrl(data?.courseThumbnailImage) ||
    imageUrl(data?.thumbnail) ||
    imageUrl(data?.bannerImage) ||
    FALLBACK_OG_IMAGE;

  // Canonicalise on the resolved slug, not the request slug (case/history).
  const canonicalSlug = (typeof data?.slug === "string" && data.slug) || slug;
  const path = `/${prefix}/${encodeURIComponent(canonicalSlug)}`;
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
    alternates: { canonical: path },
    openGraph: {
      ...(title ? { title } : {}),
      description,
      url,
      siteName: "RentPrompts",
      type: ogType,
      images: [{ url: img, ...(title ? { alt: title } : {}) }],
    },
    twitter: {
      card: "summary_large_image",
      ...(title ? { title } : {}),
      description,
      images: [img],
    },
  };
}
