import type { Metadata } from "next";

/**
 * Which deploy is this, for SEO purposes.
 *
 *  - Production (SERVER_ENV=prod): full metadata AND indexable.
 *  - Beta with SEO_PREVIEW=true: the SAME full metadata as production (titles, canonicals,
 *    share images, JSON-LD) so it can be tested before release — but NEVER indexable:
 *    robots stay noindex, robots.txt stays "Disallow: /", and next.config.js adds an
 *    X-Robots-Tag: noindex header. Beta is also behind Cloudflare Access.
 *  - Any other deploy: "Preview Mode" metadata, noindex.
 *
 * Analytics (PostHog, Meta, consent scripts) do NOT use these: they stay on SERVER_ENV alone.
 */

/** The one deploy search engines may index. */
export function isProdSite(): boolean {
  return process.env.SERVER_ENV === "prod";
}

/** Render production metadata: on production, or on beta when SEO_PREVIEW=true. */
export function seoMetadataOn(): boolean {
  return isProdSite() || process.env.SEO_PREVIEW === "true";
}

/** robots for a page that is indexable in production: index only on production itself. */
export function indexRobots(): NonNullable<Metadata["robots"]> {
  return isProdSite() ? { index: true, follow: true } : { index: false, follow: false };
}
