import Link from "next/link";

export interface BreadcrumbItem {
  name: string;
  href: string;
}

/**
 * Server-rendered breadcrumb navigation.
 * Renders real crawlable <a> links in the initial HTML and pairs with the
 * BreadcrumbList JSON-LD emitted on the same page for rich-result eligibility.
 */
export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  if (!items?.length) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="container mx-auto px-4 pt-24 md:pt-28 pb-2 text-sm text-muted-foreground"
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.href}-${i}`} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden="true">/</span>}
              {isLast ? (
                <span className="text-foreground line-clamp-1" aria-current="page">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="hover:text-foreground transition-colors"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
