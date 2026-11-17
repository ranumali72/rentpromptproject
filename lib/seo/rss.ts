// Pure RSS 2.0 builder, kept free of `@/` aliases and Next imports so node:test
// can load it directly (see tests/seo/rss.test.mjs).

export interface RssItem {
  title: string;
  /** Absolute URL of the item. Also used as the permalink guid. */
  link: string;
  description?: string;
  /** Publication date; the item gets no <pubDate> when it is missing or invalid. */
  pubDate?: string | Date;
  category?: string;
}

export interface RssChannel {
  title: string;
  /** Absolute URL of the HTML page this feed mirrors. */
  link: string;
  /** Absolute URL of the feed itself (atom:link rel="self"). */
  selfLink: string;
  description: string;
  language?: string;
  items: RssItem[];
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    // Control characters other than tab/newline/CR are invalid in XML 1.0.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
}

function toRfc822(value: string | Date | undefined): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toUTCString();
}

export function buildRssFeed(channel: RssChannel): string {
  const seen = new Set<string>();
  const items = channel.items.filter((item) => {
    if (!item?.title || !item?.link || seen.has(item.link)) return false;
    seen.add(item.link);
    return true;
  });

  // lastBuildDate comes from the newest item, never from "now": a feed whose date
  // changes on every request tells readers it changed when it did not.
  const newest = items
    .map((item) => toRfc822(item.pubDate))
    .filter((d): d is string => Boolean(d))
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0];

  const itemXml = items
    .map((item) => {
      const pubDate = toRfc822(item.pubDate);
      return [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.link)}</guid>`,
        item.description
          ? `      <description>${escapeXml(item.description)}</description>`
          : "",
        item.category ? `      <category>${escapeXml(item.category)}</category>` : "",
        pubDate ? `      <pubDate>${pubDate}</pubDate>` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(channel.title)}</title>`,
    `    <link>${escapeXml(channel.link)}</link>`,
    `    <description>${escapeXml(channel.description)}</description>`,
    `    <language>${escapeXml(channel.language ?? "en")}</language>`,
    `    <atom:link href="${escapeXml(channel.selfLink)}" rel="self" type="application/rss+xml" />`,
    newest ? `    <lastBuildDate>${newest}</lastBuildDate>` : "",
    itemXml,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter(Boolean)
    .join("\n");
}
