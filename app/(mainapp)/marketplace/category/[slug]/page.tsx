import { Suspense } from "react";
import dynamic from "next/dynamic";
import { Metadata } from "next";
import fetchUser from "../../fetchUser";
import MarketplaceSkeleton from "@/components/MarketplaceSkeleton";
import Breadcrumbs from "@/components/Breadcrumbs";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import { jsonLdHtml } from "@/app/utils/jsonLd";

// See the note on the marketplace route: `loading` is server-rendered even with
// ssr:false, so it reserves the grid's height and keeps the footer below the fold.
const RentPlace = dynamic(() => import("@/components/ui/rentplace"), {
  ssr: false,
  loading: () => <MarketplaceSkeleton />,
});

/** Safely percent-decode a single category slug segment (e.g. "ai%2Fml" → "ai/ml"). */
function decodeSlugSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const meta = await fetchSeoData("marketplace");
  const imageUrl =
    typeof meta?.metaImage === "string"
      ? meta.metaImage
      : meta?.metaImage?.url ||
        "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

  // Parse multiple categories from slug (separated by &). Decode each segment so
  // percent-encoded characters (e.g. %2F → "/" in "ai%2Fml") render as real text
  // in the title/description instead of leaking the raw "AI%2FML".
  const categories = params.slug.split('&').map(decodeSlugSegment);

  // Format category names for display (convert slug to title case)
  const categoryNames = categories.map(cat =>
    cat.split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  );

  const categoryName = categoryNames.length > 1 
    ? categoryNames.slice(0, -1).join(', ') + ' & ' + categoryNames[categoryNames.length - 1]
    : categoryNames[0];

  const categoryTitle = `${categoryName} - AI Apps & Products | Rentprompts`;
  const categoryDescription = categoryNames.length > 1
    ? `Discover premium AI apps, prompts, and digital products across ${categoryName.toLowerCase()}. Browse our curated collection of tools and assets.`
    : `Discover premium ${categoryName} AI apps, prompts, and digital products. Browse our curated collection of ${categoryName.toLowerCase()} tools and assets.`;

  if (process.env.SERVER_ENV === "prod") {
    return {
      title: {
        absolute: categoryTitle,
      },
      description: categoryDescription,
      keywords:
        (typeof meta?.metaKeywords === "string"
          ? meta.metaKeywords.split(",").map((k) => k.trim())
          : meta?.metaKeywords) || "",
      alternates: {
        canonical: `${process.env.NEXT_PUBLIC_SERVER_URL}/marketplace/category/${params.slug}`,
      },
      openGraph: {
        title: categoryTitle,
        description: categoryDescription,
        url: `${process.env.NEXT_PUBLIC_SERVER_URL}/marketplace/category/${params.slug}`,
        siteName: "Rentprompts",
        images: [
          {
            url: imageUrl,
            alt: `${categoryName} Category Banner`,
            width: 1200,
            height: 630,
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
      robots: {
        index: true,
        follow: true,
      },
    };
  } else {
    return {};
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const user = await fetchUser();

  // Parse multiple categories from slug (separated by &), decoding each segment
  // so the real category value (e.g. "ai/ml") is used for filtering and display.
  const categories = params.slug.split('&').map(decodeSlugSegment);
  const initialCategory = categories.length === 1 ? categories[0] : categories;

  // Human-readable category name (mirrors generateMetadata)
  const categoryNames = categories.map((cat) =>
    cat
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  );
  const categoryName =
    categoryNames.length > 1
      ? categoryNames.slice(0, -1).join(', ') +
        ' & ' +
        categoryNames[categoryNames.length - 1]
      : categoryNames[0];

  const breadcrumbItems = [
    { name: 'Home', href: '/' },
    { name: 'Marketplace', href: '/marketplace' },
    { name: categoryName, href: `/marketplace/category/${params.slug}` },
  ];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `https://rentprompts.com${item.href}`,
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
        Discover premium {categoryName} AI apps, prompts and digital products on
        RentPrompts. Browse a curated collection of {categoryName.toLowerCase()}{' '}
        tools and assets.
      </p>

      <Breadcrumbs items={breadcrumbItems} />

      <Suspense fallback={<MarketplaceSkeleton />}>
        <RentPlace user={user} initialCategory={initialCategory} />
      </Suspense>
    </>
  );
}
