// Pure sitemap-entry builders, kept free of `@/` aliases and Next imports so
// node:test can load them directly (see tests/seo/sitemapEntries.test.mjs).

export const SITE_URL = "https://rentprompts.com";

export type UrlEntry = { slug: string; updatedAt?: string };

export interface SitemapData {
  products?: UrlEntry[];
  apps?: UrlEntry[];
  blogs?: UrlEntry[];
  courses?: UrlEntry[];
  workshops?: UrlEntry[];
  bounties?: UrlEntry[];
  models?: {
    image?: UrlEntry[];
    video?: UrlEntry[];
    text?: UrlEntry[];
    audio?: UrlEntry[];
  };
  categories?: Array<{ value: string }>;
}

export type SitemapItem = {
  url: string;
  lastModified?: Date;
  priority?: number;
};

// Returns undefined (so the <lastmod> tag is omitted) when the source has no
// parseable date. A made-up "now" is worse than no signal: crawlers learn to
// ignore lastmod once it is wrong.
export function parseLastModified(value: unknown): Date | undefined {
  if (typeof value !== "string" && !(value instanceof Date)) return undefined;
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function dynamicEntries(
  items: UrlEntry[] | undefined,
  basePath: string,
  priority: number,
  { useLastModified = true }: { useLastModified?: boolean } = {},
): SitemapItem[] {
  // De-dupe on slug: two CMS records sharing a slug must not emit two <url>s.
  const seen = new Set<string>();
  const out: SitemapItem[] = [];
  for (const item of items ?? []) {
    if (!item?.slug || seen.has(item.slug)) continue;
    seen.add(item.slug);
    const lastModified = useLastModified
      ? parseLastModified(item.updatedAt)
      : undefined;
    out.push({
      url: `${SITE_URL}${basePath}/${encodeURIComponent(item.slug)}`,
      ...(lastModified ? { lastModified } : {}),
      priority,
    });
  }
  return out;
}

export function buildSitemapEntries(
  data: SitemapData,
  staticPaths: Array<{ path: string; priority: number }>,
  businessPaths: string[],
): SitemapItem[] {
  const categories = Array.from(
    new Set((data.categories ?? []).map((c) => c?.value).filter(Boolean)),
  );

  return [
    { url: SITE_URL, priority: 1.0 },
    ...staticPaths.map(({ path, priority }) => ({
      url: `${SITE_URL}${path}`,
      priority,
    })),
    ...dynamicEntries(data.blogs, "/blog", 0.7),
    ...dynamicEntries(data.apps, "/ai-apps", 0.75),
    ...dynamicEntries(data.bounties, "/bounties", 0.75),
    ...dynamicEntries(data.courses, "/ai-academy/course", 0.75),
    ...dynamicEntries(data.workshops, "/ai-academy/workshop", 0.75),
    // Model rows' updatedAt moves on every generation ($inc on usageCount), so
    // it says nothing about the page content changing — omit lastmod for them.
    ...(["image", "video", "text", "audio"] as const).flatMap((type) =>
      dynamicEntries(data.models?.[type], `/generate/${type}`, 0.75, {
        useLastModified: false,
      }),
    ),
    ...dynamicEntries(data.products, "/product", 0.75),
    ...categories.map((value) => ({
      url: `${SITE_URL}/marketplace/category/${encodeURIComponent(value)}`,
      priority: 0.7,
    })),
    ...businessPaths.map((path) => ({
      url: `${SITE_URL}${path}`,
      priority: 0.75,
    })),
  ];
}
