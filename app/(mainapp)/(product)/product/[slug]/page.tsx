import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../../lib/payload-utils";
import { notFound, permanentRedirect } from "next/navigation";
import { Metadata } from "next";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { PRODUCT_CATEGORIES } from "@/constants";

const ProductDetailsClient = dynamic(
  () => import("@/components/ProductDetailsClient"),
  { ssr: false }
);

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
  const product = data?.data;
  return product;
}

interface PageProps {
  params: { slug: string };
}

// Performance: Optimized metadata generation
export async function generateMetadata({
  params: { slug },
}: PageProps): Promise<Metadata> {
  try {
    if (!slug) {
      return {
        title: "Invalid Product",
        description: "Product slug is missing.",
      };
    }

    const product = await fetchProductData(slug);

    if (!product) {
      return {
        title: "Product Not Found",
        description: "The requested product could not be found.",
        openGraph: {
          title: "Product Not Found",
          description: "The requested product could not be found.",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp",
              width: 1200,
              height: 630,
              alt: "Not found",
            },
          ],
        },
      };
    }

    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || "";
    const productUrl = `${baseUrl}/product/${product.slug}`;

    const fallbackImage =
      "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";

    const firstImage =
      product?.meta?.image?.url ||
      product?.images?.[0]?.image?.url ||
      fallbackImage;

    const validUrls = firstImage ? [firstImage] : [fallbackImage];

    if (process.env.SERVER_ENV !== "prod") {
      return {
        title: product?.name || "Product",
        description: product?.description || "",
      };
    }

    return {
      title: product?.meta?.title || product?.name || "Product",
      description:
        product?.meta?.description ||
        product?.description ||
        "Explore product details on Rentprompts.",

      alternates: {
        canonical: `/product/${product.slug}`,
      },

      openGraph: {
        title: product?.name || "Product",
        description:
          product?.meta?.description ||
          product?.description ||
          "Product details on Rentprompts.",
        url: productUrl,
        siteName: "Rentprompts.com",
        images: validUrls.map((url) => ({
          url,
          alt: `${product?.name || "Product"} image`,
          width: 1200,
          height: 630,
        })),
      },

      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    };
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    return {
      title: "Product Not Found",
      description: "The requested product could not be found.",
    };
  }
}

const Page = async ({ params: { slug } }: PageProps) => {
  // Performance: Parallel data fetching
  const [userResponse, product] = await Promise.all([
    getServerSideUser(cookies()),
    fetchProductData(slug),
  ]);
  const { user } = userResponse;
  if (!product) return notFound();

  // Redirect old slugs to new canonical slug
  if (product.needsRedirect && product.canonicalSlug) {
    permanentRedirect(`/product/${product.canonicalSlug}`);
  }

  let userRating = 0;
  try {
    const nextCookies = cookies();
    const ratingRes = user?.id
      ? await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/rating/${product.id}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Cookie: nextCookies.toString(),
            },
            cache: "no-store",
          }
        ).catch(() => null)
      : null;

    if (ratingRes?.ok) {
      const ratingJson = await ratingRes.json();
      if (ratingJson?.rating !== undefined) {
        userRating = ratingJson.rating;
      }
    }
  } catch (error) {
    console.error("Error fetching product rating in Page:", error);
  }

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
        initialUserRating={userRating}
      />

      {/* Similar Products */}
      {product?.user?.id !== user?.id && (
        <div className="bg-muted/30 py-12">
          <Container>
            <ProductReel
              href="/products"
              query={{ category: product.category, limit: 8, excludeId: product.id }}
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
