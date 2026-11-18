import { Suspense, cache } from "react";
import { seoMetadataOn, indexRobots } from "@/lib/seo/env";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import fetchUser from "../../fetchUser";
import MarketplaceSkeleton from "@/components/MarketplaceSkeleton";
import Breadcrumbs from "@/components/Breadcrumbs";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import { jsonLdHtml } from "@/app/utils/jsonLd";
import { SITE_URL } from "@/lib/seo/metadata";

import { fetchInitialMarketplaceLists } from "@/components/ui/fetchInitialMarketplaceLists";

import { RentPlace } from "./page.islands";

type CategorySearchParams = Record<string, string | string[] | undefined>;

// The grid island, rendered with the first page of each of its reels already
// fetched (see fetchInitialMarketplaceLists). Inside the page's Suspense boundary,
// so the rest of the page streams without waiting for it.
async function CategoryGrid({
  user,
  initialCategory,
  categories,
  searchParams,
}: {
  user: any;
  initialCategory: string | string[];
  categories: string[];
  searchParams: Promise<CategorySearchParams>;
}) {
  const initialLists = await fetchInitialMarketplaceLists(await searchParams, categories);
  return (
    <RentPlace
      user={user}
      initialCategory={initialCategory}
      initialLists={initialLists}
    />
  );
}
// See the note on the marketplace route: `loading` is server-rendered even with
// ssr:false, so it reserves the grid's height and keeps the footer below the fold.

/** Safely percent-decode a single category slug segment (e.g. "ai%2Fml" → "ai/ml"). */
function decodeSlugSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

// The marketplace filter builds category URLs from the value with whitespace
// turned into hyphens (slugifyCategoryValue in components/ui/rentplace.tsx).
const categoryKey = (value: string) => value.trim().replace(/\s+/g, "-");

/**
 * value → editor-written label for every category in the CMS taxonomy (the
 * public category collection). null when the lookup fails, in which case the
 * page falls back to slug-derived names rather than 404ing real categories.
 */
const fetchCategoryLabels = cache(async (): Promise<Map<string, string> | null> => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category?limit=0&depth=0`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const labels = new Map<string, string>();
    for (const doc of data?.docs ?? []) {
      if (typeof doc?.value !== "string" || !doc.value) continue;
      const label = (typeof doc.label === "string" && doc.label.trim()) || doc.value;
      labels.set(doc.value, label);
      labels.set(categoryKey(doc.value), label);
    }
    return labels;
  } catch {
    return null;
  }
});

/** "self-help" → "Self Help": only used when the taxonomy lookup is unavailable. */
const titleCaseSlug = (value: string) =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const joinNames = (names: string[]) =>
  names.length > 1
    ? names.slice(0, -1).join(", ") + " & " + names[names.length - 1]
    : names[0];

async function resolveCategories(rawSlug: string) {
  const labels = await fetchCategoryLabels();
  // A real category value can itself contain "&" ("business-&-marketing", listed
  // in the sitemap as business-%26-marketing), so try the whole slug first.
  const whole = decodeSlugSegment(rawSlug);
  // Otherwise multiple categories are joined with "&". Decode each segment so the
  // real value (e.g. "AI/ML" from "AI%2FML") is used for filtering and display.
  const categories = labels?.has(whole)
    ? [whole]
    : rawSlug.split("&").map(decodeSlugSegment);
  // Only meaningful when the lookup succeeded.
  const unknown = labels ? categories.some((c) => !labels.has(c)) : false;
  const names = categories.map((c) => labels?.get(c) ?? titleCaseSlug(c));
  return {
    categories,
    unknown,
    categoryName: joinNames(names),
    isCombination: categories.length > 1,
  };
}

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<CategorySearchParams>;
}

export async function generateMetadata(props: CategoryPageProps): Promise<Metadata> {
  const params = await props.params;
  const [meta, { categories, unknown, categoryName, isCombination }] = await Promise.all([
    fetchSeoData("marketplace"),
    resolveCategories(params.slug),
  ]);

  // Not a category: the page renders the 404 view. The route sits under the
  // marketplace loading.tsx, so the status can't change once streaming starts —
  // noindex is what keeps it out of the index.
  if (unknown) {
    return { title: "Category not found", robots: { index: false, follow: false } };
  }

  const imageUrl =
    typeof meta?.metaImage === "string"
      ? meta.metaImage
      : meta?.metaImage?.url ||
        "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

  const categoryTitle = `${categoryName} - AI Apps & Products | Rentprompts`;
  const categoryDescription = isCombination
    ? `Discover AI apps, prompts, and digital products across ${categoryName} on RentPrompts.`
    : `Discover ${categoryName} AI apps, prompts, and digital products on RentPrompts, from creators across the marketplace.`;
  // Same encoding as the sitemap entry for this category.
  const path = `/marketplace/category/${encodeURIComponent(categories[0])}`;

  if (seoMetadataOn()) {
    return {
      title: {
        absolute: categoryTitle,
      },
      description: categoryDescription,
      keywords:
        (typeof meta?.metaKeywords === "string"
          ? meta.metaKeywords.split(",").map((k) => k.trim())
          : meta?.metaKeywords) || "",
      // Combinations ("a&b") are filter states of the single-category pages,
      // which are the ones listed in the sitemap: follow their links, but keep
      // the unbounded set of combinations out of the index.
      ...(isCombination
        ? { robots: { index: false, follow: true } }
        : {
            alternates: { canonical: path },
            robots: indexRobots(),
          }),
      openGraph: {
        title: categoryTitle,
        description: categoryDescription,
        ...(isCombination ? {} : { url: path }),
        siteName: "RentPrompts",
        images: [
          {
            url: imageUrl,
            alt: `${categoryName} Category Banner`,
          },
        ],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title: categoryTitle,
        description: categoryDescription,
        images: [
          {
            url: imageUrl,
            alt: meta?.metaImage?.alt || `${categoryName} Category Banner`,
          },
        ],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    };
  } else {
    return {};
  }
}

export default async function CategoryPage(props: CategoryPageProps) {
  const params = await props.params;
  const [user, { categories, unknown, categoryName }] = await Promise.all([
    fetchUser(),
    resolveCategories(params.slug),
  ]);
  if (unknown) notFound();

  const initialCategory = categories.length === 1 ? categories[0] : categories;

  const breadcrumbItems = [
    { name: 'Home', href: '/' },
    { name: 'Marketplace', href: '/marketplace' },
    {
      name: categoryName,
      href: `/marketplace/category/${categories.map(encodeURIComponent).join('&')}`,
    },
  ];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.href === '/' ? '' : item.href}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbJsonLd) }}
      />

      {/* Crawlable content — the grid below is a client-only island. */}
      <h1 className="sr-only">
        {categoryName} — AI Apps, Prompts &amp; Digital Products
      </h1>
      <p className="sr-only">
        Discover {categoryName} AI apps, prompts and digital products on
        RentPrompts, from creators across the marketplace.
      </p>

      <Breadcrumbs items={breadcrumbItems} />

      <Suspense fallback={<MarketplaceSkeleton />}>
        <CategoryGrid
          user={user}
          initialCategory={initialCategory}
          categories={categories}
          searchParams={props.searchParams ?? Promise.resolve({})}
        />
      </Suspense>
    </>
  );
}
