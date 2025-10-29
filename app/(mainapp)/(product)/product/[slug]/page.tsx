import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../../lib/payload-utils";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { PRODUCT_CATEGORIES } from "@/constants";
import Image from "next/image";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
// import ProductDetailsClient from "@/components/ProductDetailsClient";
const ProductDetailsClient = dynamic(
  () => import("@/components/ProductDetailsClient"),
  { ssr: false }
);

// import ProductReel from "@/components/ProductReel";
const ProductReel = dynamic(() => import("@/components/ProductReel"), {
  ssr: false,
});

// Fetch product data from external API
async function fetchProductData(slug: string) {
  const response = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/products/productbyslug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
    }
  );

  const data = await response.json();
  const product = data?.data; // Payload-style response: { docs: [...] }

  return product;
}

// Performance: Optimized metadata generation
export async function generateMetadata({
  params: { slug },
}: PageProps): Promise<Metadata> {
  try {
    const product = await fetchProductData(slug);
    if (!product) {
      return {
        title: "Product Not Found",
        description: "The requested product could not be found.",
      };
    }
    const productUrl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/product/${product.slug}`;
    const validUrls = product.images?.[0]?.image?.url
      ? [product.images[0].image.url]
      : [];

    return process.env.SERVER_ENV === "prod"
      ? {
          title: product.name,
          description: product.description,
          alternates: { canonical: `/product/${product.slug}` },
          openGraph: {
            title: product.name,
            url: productUrl,
            siteName: "Rentprompt.com",
            images: validUrls.map((url) => ({
              url,
              alt: `${product.name} image`,
              width: 1200,
              height: 630,
            })),
          },
          verification: {
            google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
          },
        }
      : {};
  } catch (error) {
    return {
      title: "Product Not Found",
      description: "The requested product could not be found.",
    };
  }
}

interface PageProps {
  params: { slug: string };
}

const Page = async ({ params: { slug } }: PageProps) => {
  // Performance: Parallel data fetching
  const [userResponse, product] = await Promise.all([
    getServerSideUser(cookies()),
    fetchProductData(slug),
  ]);
  const { user } = userResponse;
  if (!product) return notFound();

  // Performance: Cached calculations
  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label;
  const validUrls =
    product.images
      ?.map((img: any) => img?.url)
      .filter(
        (url: string | null | undefined) => url && !url.includes("null")
      ) || [];

  const userName = (product.user as any)?.user_name;
  const userImage =
    (product.user as any)?.profileImage ||
    "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";
  const likes = product?.likesCount || 0;
  const isInitiallyLiked = product.likes_user_id?.includes(user?.id) || false;

  return (
    <>
      <Loader />
      <ProductDetailsClient
        product={product}
        user={user}
        validUrls={validUrls}
        label={label}
        likes={likes}
        isInitiallyLiked={isInitiallyLiked}
        userName={userName}
        userImage={userImage}
        createdAt={product.createdAt}
      />

      {/* Similar Products */}
      {product?.user?.id !== user?.id && (
        <div className="bg-muted/30 py-12">
          <Container>
            <ProductReel
              href="/products"
              query={{ category: product.category, limit: 4 }}
              title="Similar products"
              subtitle={`Browse similar products just like '${product.name}'`}
              user={user}
              mobileSingleCard
            />
          </Container>
        </div>
      )}
    </>
  );
};

export default Page;
