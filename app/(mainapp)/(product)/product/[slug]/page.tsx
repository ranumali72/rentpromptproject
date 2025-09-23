import { PRODUCT_CATEGORIES } from "@/constants";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import { Product, User } from "@/server/payload-types";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../../lib/payload-utils";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Container from "@/components/ui/container";
import { Metadata, ResolvingMetadata } from "next";
import ProductDetailsClient from "@/components/ProductDetailsClient";
import ProductReel from "@/components/ProductReel";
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
  const userName = (product?.user as User)?.user_name;
  const userEmailName = (product?.user as User)?.email?.split("@")[0];
  const userId = (product?.user as User)?.id;
  const userImage = (product?.user as any)?.profileImage?.url;
  const likes = (product.likes as string[]).length;
  const isInitiallyLiked = product.likes.some(
    (like: any) => like.user?.id === user?.id
  );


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
            />
          </Container>
        </div>
      )}
    </>
  );
};

export default Page;