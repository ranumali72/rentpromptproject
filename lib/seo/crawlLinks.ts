// Pure builders for the server-rendered link lists that give client-only listing
// pages a crawl path. Kept free of `@/` aliases and Next imports so node:test can
// load it directly (see tests/seo/crawlLinks.test.mjs).

export type CrawlLink = { href: string; label: string };

/** Turn a URL slug into readable anchor text: "my-cool-app" → "My Cool App". */
export function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/**
 * Links to detail pages, one per slug: de-duplicated, slug percent-encoded the
 * same way the sitemap does, and capped so the HTML stays lean (the sitemap is
 * the complete list).
 */
export function buildCrawlLinks(
  items: Array<{ slug?: string | null }> | null | undefined,
  basePath: string,
  limit = 300,
): CrawlLink[] {
  const base = `/${basePath.replace(/^\/+|\/+$/g, "")}`;
  const seen = new Set<string>();
  const links: CrawlLink[] = [];
  for (const item of items ?? []) {
    const slug = typeof item?.slug === "string" ? item.slug.trim() : "";
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    links.push({
      href: `${base}/${encodeURIComponent(slug)}`,
      label: humanizeSlug(slug),
    });
    if (links.length >= limit) break;
  }
  return links;
}
