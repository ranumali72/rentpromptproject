import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../../lib/payload-utils";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { PRODUCT_CATEGORIES } from "@/constants";
import { Check } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

// Define prop types
type ImageSliderProps = { urls: string[]; label?: string };
type ProductLikeButtonProps = {
  productId: string;
  initialLikes: number;
  isInitiallyLiked: boolean;
  userId: string | null;
};
type StarRatingProps = { user: any; productId: string };
type AnimatedModelProductProps = { user: any; productId: string; product: any };
type BuyNowProductWrapperProps = { product: any; user: any };
type ProductReelProps = {
  href: string;
  query: { category: string; limit: number };
  title: string;
  subtitle: string;
  user: any;
};

// Dynamically import heavy components
const ImageSlider = dynamic<ImageSliderProps>(
  () => import("@/components/ImageSlider"),
  {
    ssr: true,
    loading: () => (
      <div className="h-[300px] w-full bg-gray-200 animate-pulse rounded-lg" />
    ),
  }
);
const ProductLikeButton = dynamic<ProductLikeButtonProps>(
  () => import("@/components/ProductLikeButton"),
  {
    ssr: false,
    loading: () => (
      <div className="w-24 h-8 bg-gray-300 rounded animate-pulse" />
    ),
  }
);
const StarRating = dynamic<StarRatingProps>(
  () => import("@/components/RatingStar"),
  {
    ssr: false,
    loading: () => (
      <div className="w-32 h-6 bg-gray-300 rounded animate-pulse" />
    ),
  }
);
import { AnimatedModelProduct } from "../../../../../components/AnimatedModelProduct";
const BuyNowProductWrapper = dynamic<BuyNowProductWrapperProps>(
  () => import("@/components/BuyNowProductWrapper"),
  {
    ssr: false,
    loading: () => (
      <div className="w-32 h-10 bg-gray-300 rounded animate-pulse" />
    ),
  }
);
import ProductReel from "@/components/ProductReel";
import { Icons } from "@/components/Icons";
const DescriptionToggle = dynamic(
  () => import("@/components/DescriptionToggle"),
  {
    ssr: true,
    loading: () => (
      <div className="h-20 w-full bg-gray-200 animate-pulse rounded" />
    ),
  }
);

// Performance: Memoized time calculation
const getRelativeTime = (dateString: string): string => {
  const createdAt = new Date(dateString).getTime();
  const now = new Date().getTime();
  const diffInMs = now - createdAt;

  const diffInSec = Math.floor(diffInMs / 1000);
  const diffInMin = Math.floor(diffInSec / 60);
  const diffInHours = Math.floor(diffInMin / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  const diffInMonths = Math.floor(diffInDays / 30);
  const diffInYears = Math.floor(diffInMonths / 12);

  if (diffInYears > 0)
    return `${diffInYears} Year${diffInYears > 1 ? "s" : ""} ago`;
  if (diffInMonths > 0)
    return `${diffInMonths} Month${diffInMonths > 1 ? "s" : ""} ago`;
  if (diffInDays > 0)
    return `${diffInDays} Day${diffInDays > 1 ? "s" : ""} ago`;
  if (diffInHours > 0)
    return `${diffInHours} Hour${diffInHours > 1 ? "s" : ""} ago`;
  if (diffInMin > 0)
    return `${diffInMin} Minute${diffInMin > 1 ? "s" : ""} ago`;
  return "Just now";
};

// Fetch product data from external API
async function fetchProductData(slug: string) {
  const response = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/products?where[slug][equals]=${encodeURIComponent(slug)}`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Product not found");
    }
    throw new Error("API fetch failed");
  }

  const data = await response.json();
  const product = data?.docs?.[0]; // Payload-style response: { docs: [...] }

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
}

// Performance: Optimized metadata generation
export async function generateMetadata({
  params: { slug },
}: PageProps): Promise<Metadata> {
  try {
    const product = await fetchProductData(slug);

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

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Products", href: "/products" },
];

// Performance: Separate component for images
const ProductImages = ({ validUrls }: { validUrls: string[] }) => (
  <Suspense
    fallback={<div className="h-[528px] w-full bg-gray-200 animate-pulse" />}
  >
    <ScrollArea className="hidden md:block md:w-[40%] h-[528px] md:h-[828px]">
      <div className="flex flex-col gap-4">
        {validUrls.map((url, i) => (
          <div key={i} className="rounded-lg overflow-hidden">
            <Image
              className="rounded-lg aspect-square object-cover"
              src={url}
              alt={`Product image ${i + 1}`}
              width={410}
              height={410}
              loading={i === 0 ? "eager" : "lazy"}
              priority={i === 0}
              quality={85}
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
            />
          </div>
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  </Suspense>
);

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
  const validUrls = (product.images
    ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
    .filter(Boolean) || []) as string[];
  const productId = product.id;
  const userName = (product.user as any)?.user_name;
  const userId = (product.user as any)?.id;
  const userImage = (product.user as any)?.profileImage?.url;
  const likes = (product.likes as string[])?.length || 0;
  const isInitiallyLiked =
    product.likes?.some((like: any) => like.user?.id === user?.id) || false;
  const relativeTime = getRelativeTime(product.createdAt);

  return (
    <Container>
      <Suspense
        fallback={
          <div className="h-16 w-16 bg-gray-200 animate-pulse rounded-full mx-auto" />
        }
      >
        <Loader />
      </Suspense>
      <div className="px-4">
        <div className="bg-background pt-10 md:pt-4 md:mt-10 mb-24">
          <div className="lg:p-14 p-4 md:flex gap-3 lg:gap-7 lg:mx-20 shadow-input rounded-xl mt-8 md:mt-16 shadow-2xl bg-gradient-to-r from-indigo-900 to-indigo-600">
            <div className="w-full md:w-[60%] mx-auto">
              <div className="rounded-lg overflow-hidden">
                <Suspense
                  fallback={
                    <div className="bg-gray-200 animate-pulse rounded-lg" />
                  }
                >
                  <ImageSlider urls={validUrls} label={label} />
                </Suspense>
              </div>
              <div className="border-x border-b border-muted mt-6">
                <div className="lg:px-4 px-2 pt-1">
                  <div className="mt-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-50 capitalize">
                      {product.name}
                    </h1>
                    {product.approvedForSale === "approved" && (
                      <Suspense
                        fallback={
                          <div className="w-24 h-8 bg-gray-300 rounded animate-pulse" />
                        }
                      >
                        <ProductLikeButton
                          productId={productId}
                          initialLikes={likes}
                          isInitiallyLiked={isInitiallyLiked}
                          userId={user?.id ?? null}
                        />
                      </Suspense>
                    )}
                  </div>
                  <div className="flex mt-4 justify-between items-center">
                    <div className="flex items-center">
                      <div className="rounded-full w-10 h-10 overflow-hidden">
                        <Image
                          className="h-auto w-10 rounded-full"
                          src={userImage ?? "/png/avatar/2.png"}
                          alt={`User avatar for ${userName || "Anonymous"}`}
                          width={40}
                          height={40}
                          loading="lazy"
                          quality={75}
                        />
                      </div>
                      <Link
                        className="text-white ml-2 text-base md:text-xl first-letter:uppercase"
                        href={`/users/${userName}`}
                      >
                        {userName || "Anonymous"}
                      </Link>
                    </div>
                    <div className="flex items-center flex-col">
                      <div className="flex gap-[2px] items-center">
                        {product.approvedForSale === "approved" ? (
                          <>
                            <Check
                              aria-hidden="true"
                              className="h-5 w-5 md:h-7 md:w-5 flex-shrink-0 text-green-500"
                              style={{ strokeWidth: "5" }}
                            />
                            <p className="text-sm md:text-lg text-white">
                              Verified
                            </p>
                          </>
                        ) : (
                          <>
                            {product.approvedForSale === "pending" && (
                              <Icons.pending className="h-5 w-5 md:h-7 md:w-5" />
                            )}
                            {product.approvedForSale === "denied" && (
                              <Icons.denied />
                            )}
                            <p className="text-sm md:text-lg text-white first-letter:uppercase">
                              {product.approvedForSale}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <section className="mt-4">
                    <Suspense
                      fallback={
                        <div className="h-20 w-full bg-gray-200 animate-pulse rounded" />
                      }
                    >
                      <DescriptionToggle description={product.description} />
                    </Suspense>
                  </section>
                  {product.approvedForSale === "approved" && (
                    <div className="mt-2 flex gap-3">
                      <Suspense
                        fallback={
                          <div className="w-32 h-6 bg-gray-300 rounded animate-pulse" />
                        }
                      >
                        <StarRating user={user} productId={product.id} />
                      </Suspense>
                    </div>
                  )}
                  <div className="flex justify-between mt-4">
                    <div>
                      {product.affiliated_with && (
                        <div>
                          Affiliated With:{" "}
                          <a
                            href={product.affiliated_with}
                            className="text-green-500 underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {product.affiliated_with.substring(0, 30) + "..."}
                          </a>
                        </div>
                      )}
                    </div>
                    <div className="text-sm bg-white/30 text-white px-2 py-1 rounded">
                      {relativeTime}
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent my-6 h-[1px] w-full" />
                <div className="px-4 pb-6">
                  <div className="flex justify-between items-center pb-4">
                    <div className="font-bold text-white text-3xl flex items-center gap-1">
                      {product.price === 0 ? (
                        <div className="px-4 py-1 rounded-full bg-gradient-to-r text-white text-2xl font-bold uppercase tracking-wider shadow-xl border-2 border-white transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-2xl">
                          FREE
                        </div>
                      ) : (
                        product.price
                      )}
                      {product.price !== 0 && (
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={30}
                          height={31}
                          className="mt-[2px]"
                          loading="lazy"
                        />
                      )}
                    </div>
                    {product.product_type && (
                      <div className="ml-4 rounded bg-pink-500 text-white px-2 pb-[3px] md:px-2 text-base md:text-md uppercase">
                        {product.product_type}
                      </div>
                    )}
                  </div>
                  {product?.user?.id !== user?.id && (
                    <Suspense
                      fallback={
                        <div className="w-32 h-10 bg-gray-300 rounded animate-pulse" />
                      }
                    >
                      <BuyNowProductWrapper product={product} user={user} />
                    </Suspense>
                  )}
                </div>
                {product.approvedForSale === "approved" && (
                  <Suspense
                    fallback={
                      <div className="w-full h-32 bg-gray-300 rounded animate-pulse" />
                    }
                  >
                    <AnimatedModelProduct
                      user={user}
                      productId={product.id}
                      product={product}
                    />
                  </Suspense>
                )}
              </div>
            </div>
            <ProductImages validUrls={validUrls} />
          </div>
          {product.user?.id !== user?.id && (
            <Suspense
              fallback={
                <div className="h-64 animate-pulse bg-gray-200 rounded-lg" />
              }
            >
              <ProductReel
                href="/products"
                query={{ category: product?.category, limit: 4 }}
                title="Similar products"
                subtitle={`Browse similar products just like '${product.name}'`}
                user={user}
              />
            </Suspense>
          )}
        </div>
      </div>
    </Container>
  );
};

export default Page;
