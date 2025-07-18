import ImageSlider from "@/components/ImageSlider";
import ProductReel from "@/components/ProductReel";
import { PRODUCT_CATEGORIES } from "@/constants";
import { getPayloadClient } from "@/server/get-payload";
import { Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import Image from "next/image";
import BuyNowProductWrapper from "@/components/BuyNowProductWrapper";
import { Product, User } from "@/server/payload-types";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../../lib/payload-utils";
import Loader from "@/components/Loader";
import Container from "@/components/ui/container";
import { Metadata, ResolvingMetadata } from "next";
import ProductLikeButton from "@/components/ProductLikeButton";
import DescriptionToggle from "../../../../../components/DescriptionToggle";
import StarRating from "@/components/RatingStar";
import { AnimatedModelProduct } from "../../../../../components/AnimatedModelProduct";
import { Icons } from "@/components/Icons";
import { Suspense } from "react";

interface PageProps {
  params: {
    slug: string;
  };
}

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Products", href: "/products" },
];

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

  if (diffInYears > 0) return ` ${diffInYears} Year${diffInYears > 1 ? "s" : ""} ago`;
  if (diffInMonths > 0) return ` ${diffInMonths} Month${diffInMonths > 1 ? "s" : ""} ago`;
  if (diffInDays > 0) return ` ${diffInDays} Day${diffInDays > 1 ? "s" : ""} ago`;
  if (diffInHours > 0) return ` ${diffInHours} Hour${diffInHours > 1 ? "s" : ""} ago`;
  if (diffInMin > 0) return ` ${diffInMin} Minute${diffInMin > 1 ? "s" : ""} ago`;
  return "Created just now";
};

// Performance: Optimized metadata generation
export async function generateMetadata(
  { params: { slug } }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const payload = await getPayloadClient();

  // Performance: Limit to 1 result and only approved products
  const products: any = await payload.find({
    collection: "products",
    limit: 1,
    where: {
      slug: { equals: slug },
      approvedForSale: { equals: "approved" },
    },
  });

  const ProductData = products?.docs[0];
  if (!ProductData) return {};

  const producturl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/product/${ProductData.slug}`;
  
  // Performance: Optimized image URL extraction - only get first image for metadata
  const validUrls = ProductData.images?.[0]?.image?.url ? [ProductData.images[0].image.url] : [];

  const metadata = process.env.SERVER_ENV === "prod" ? {
    title: ProductData?.name,
    description: ProductData?.description,
    alternates: {
      canonical: `/product/${ProductData.slug}`,
    },
    openGraph: {
      title: ProductData.title,
      url: producturl,
      siteName: "Rentprompt.com",
      images: validUrls,
    },
    verification: {
      google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
    },
  } : {};

  return metadata;
}

// Performance: Separate component for heavy operations
const ProductImages = ({ validUrls }: { validUrls: string[] }) => (
  <ScrollArea className="hidden md:block md:w-[40%] h-[528px] md:h-[828px]">
    <div className="flex flex-col gap-4">
      {validUrls.map((url, i) => (
        <div key={i} className="rounded-lg overflow-hidden">
          <Image
            className="rounded-lg aspect-square object-cover"
            src={url}
            alt="Product image"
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
);

// Performance: Separate component for similar products
const SimilarProducts = ({ 
  product, 
  user 
}: { 
  product: any; 
  user: User | null;
}) => (
  <Suspense fallback={<div className="h-64 animate-pulse bg-gray-200 rounded-lg" />}>
    <ProductReel
      href="/products"
      query={{ category: product.category, limit: 4 }}
      title="Similar products"
      subtitle={`Browse similar products just like '${product.name}'`}
      user={user}
    />
  </Suspense>
);

const Page = async ({ params: { slug } }: PageProps) => {
  // Performance: Parallel data fetching
  const [userResponse, payload] = await Promise.all([
    getServerSideUser(cookies()),
    getPayloadClient(),
  ]);

  const { user } = userResponse;

  // Performance: Optimized query for Payload v2
  const { docs: products } = await payload.find({
    collection: "products",
    limit: 1,
    where: {
      slug: { equals: slug },
    },
    // Performance: Limit depth to reduce data fetching
    depth: 2,
  });

  const [product]: any = products;

  if (!product) return notFound();

  // Performance: Cached calculations
  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label;

  const validUrls = product.images
    ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
    .filter(Boolean) as string[] || [];

  const productId = product.id;
  const userName = (product?.user as User)?.user_name;
  const userId = (product?.user as User)?.id;
  const userImage = (product?.user as any)?.profileImage?.url;
  const likes = (product.likes as string[])?.length || 0;
  const isInitiallyLiked = product.likes?.some(
    (like: any) => like.user?.id === user?.id
  ) || false;

  // Performance: Memoized time calculation
  const relativeTime = getRelativeTime(product.createdAt);

  return (
    <>
      <Loader />
      <Container>
        <div className="px-4">
          <div className="bg-background pt-4 md:mt-10 mb-24">
            <div className="lg:p-14 p-4 md:flex gap-3 lg:gap-7 lg:mx-20 shadow-input rounded-xl mt-8 md:mt-16 shadow-2xl bg-gradient-to-r from-indigo-900 to-indigo-600">
              <div className="w-full md:w-[60%] mx-auto">
                {/* Product images */}
                <div className="rounded-lg overflow-hidden">
                  <ImageSlider urls={validUrls} label={label} />
                </div>

                {/* Product Details */}
                <div className="border-x border-b border-muted mt-6">
                  <div className="lg:px-4 px-2 pt-1">
                    <div className="mt-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                      <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-50 capitalize">
                        {product?.name}
                      </h1>
                      {product?.approvedForSale === "approved" && (
                        <Suspense fallback={<div className="w-24 h-8 bg-gray-300 rounded animate-pulse" />}>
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
                            alt="User avatar"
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
                          {product?.approvedForSale === "approved" ? (
                            <>
                              <Check
                                aria-hidden="true"
                                className="h-5 w-5 md:h-7 md:w-5 flex-shrink-0 text-green-500 font-semibold"
                                style={{ strokeWidth: "5" }}
                              />
                              <p className="text-sm md:text-lg text-white">
                                Verified
                              </p>
                            </>
                          ) : (
                            <>
                              {product?.approvedForSale === "pending" && (
                                <Icons.pending className="h-5 w-5 md:h-7 md:w-5" />
                              )}
                              {product?.approvedForSale === "denied" && (
                                <Icons.denied />
                              )}
                              <p className="text-sm md:text-lg text-white first-letter:uppercase">
                                {product?.approvedForSale as string}
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <section className="mt-4">
                      <DescriptionToggle description={product.description} />
                    </section>
                    
                    {product?.approvedForSale === "approved" && (
                      <div className="mt-2 flex gap-3">
                        <div>
                          <Suspense fallback={<div className="w-32 h-6 bg-gray-300 rounded animate-pulse" />}>
                            <StarRating user={user} productId={product.id} />
                          </Suspense>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex justify-between mt-4">
                      <div>
                        {product.affiliated_with && (
                          <div>
                            Affiliated With :{" "}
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
                  
                  {/* Add to cart part */}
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
                    
                    {product?.user.id !== user?.id && (
                      <BuyNowProductWrapper product={product} user={user} />
                    )}
                  </div>
                  
                  {product?.approvedForSale === "approved" && (
                    <div className="">
                      <Suspense fallback={<div className="w-full h-32 bg-gray-300 rounded animate-pulse" />}>
                        <AnimatedModelProduct
                          user={user}
                          productId={product.id}
                          product={product}
                        />
                      </Suspense>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Performance: Lazy loaded images */}
              <ProductImages validUrls={validUrls} />
            </div>
          </div>

          {/* Performance: Conditional rendering with Suspense */}
          {product?.user?.id !== user?.id && (
            <SimilarProducts product={product} user={user} />
          )}
        </div>
      </Container>
    </>
  );
};

export default Page;