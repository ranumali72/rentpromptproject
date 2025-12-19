import { Suspense } from "react";
import dynamic from "next/dynamic";
import { Metadata } from "next";
import fetchUser from "../../fetchUser";
import Loader from "@/components/Loader";
import { fetchSeoData } from "@/services/seo/fetchSeoData";

const RentPlace = dynamic(() => import("@/components/ui/rentplace"), {
  ssr: false,
});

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

  // Parse multiple categories from slug (separated by &)
  const categories = params.slug.split('&');
  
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
  
  // Parse multiple categories from slug (separated by &)
  const categories = params.slug.split('&');
  const initialCategory = categories.length === 1 ? categories[0] : categories;

  return (
    <Suspense fallback={<Loader />}>
      <RentPlace user={user} initialCategory={initialCategory} />
    </Suspense>
  );
} 
