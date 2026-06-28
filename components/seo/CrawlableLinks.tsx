/**
 * CrawlableLinks — a server-rendered, visually-hidden <nav> of real <a href> links.
 *
 * Marketplace and blog listings hydrate client-side (ssr:false / "use client"), so
 * their item links never appear in the server HTML — making the catalog invisible to
 * search/AI crawlers that don't run JS. This component emits real anchor tags in the
 * initial HTML so those pages have a crawl path, without altering the interactive UI.
 *
 * It is sr-only (present in the DOM, visually hidden) — the links match the real
 * destinations, so this is an accessibility-style hide, not cloaking.
 */
export type CrawlLink = { href: string; label: string };

export default function CrawlableLinks({
  heading,
  links,
}: {
  heading: string;
  links: CrawlLink[];
}) {
  if (!links?.length) return null;

  return (
    <nav className="sr-only" aria-label={heading}>
      <h2>{heading}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href}>{l.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Turn a URL slug into readable anchor text: "my-cool-app" → "My Cool App". */
export function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}
