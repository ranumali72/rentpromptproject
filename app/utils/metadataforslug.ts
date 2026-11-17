import type { Metadata } from "next";
import { seoMetadataOn } from "@/lib/seo/env";
import { buildDetailMetadata } from "@/lib/seo/metadata";

// Kept importable from here: getPageMetadata and the user profile page use it.
export { imageUrl } from "@/lib/seo/metadata";

/**
 * Metadata for a detail page (AI app, bounty, course, workshop, model) built
 * from the published CMS record. The logic lives in lib/seo/metadata.ts so it
 * can be unit-tested; this wrapper only supplies the environment.
 *
 * `data` must be null/undefined for a record that does not exist — the result
 * is then noindex with no canonical, instead of a generic indexable page.
 */
export async function generatePageMetadata({
  data,
  type,
  slug,
  ogType,
}: {
  data: any;
  type: string;
  slug: string;
  ogType?: "website" | "article";
}): Promise<Metadata> {
  return buildDetailMetadata({
    data,
    type,
    slug,
    ogType,
    isProd: seoMetadataOn(),
  });
}
