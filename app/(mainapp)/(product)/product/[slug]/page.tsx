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
import { log } from "node:console";
import { AnimatedModelProduct } from "../../../../../components/AnimatedModelProduct";
import { Icons } from "@/components/Icons";

interface PageProps {
  params: {
    slug: string;
  };
}

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Products", href: "/products" },
];

export async function generateMetadata(
  { params: { slug } }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const payload = await getPayloadClient();

  const products: any = await payload.find({
    collection: "products",
    // limit: 1,
    where: {
      slug: {
        equals: slug,
      },
      approvedForSale: {
        equals: "approved",
      },
    },
  });
  const ProductData = products?.docs[0] || "";

  const producturl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/product/${ProductData.slug}`;
  // const validUrls = ProductData.images?.image?.url;
  const validUrls = ProductData.images
    ? (ProductData.images
        .map((img: any) => img.image?.url) // Access only `image.url`
        .filter(Boolean)[0] as string[]) // Filter out any undefined or null URLs
    : [];
  // console.log("validUrls", validUrls);

  const metadata =
    process.env.SERVER_ENV === "prod"
      ? {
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
        }
      : null;

  return metadata;
}

const Page = async ({ params: { slug } }: PageProps) => {
  // const { productId } = params;

  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  // if (response.status === 401) {
  //   toast.error("Session expired. Please log in again.");
  //   redirect('/sign-in');
  //   return <div>Loading...</div>;
  // }

  const { user } = response;
  // if (!user) {
  //   redirect("/sign-in"); // Redirect to login page
  //   return null; // Ensure no further rendering
  // }
  const payload = await getPayloadClient();

  const { docs: products } = await payload.find({
    collection: "products",
    limit: 1,
    where: {
      slug: {
        equals: slug,
      },
      // approvedForSale: {
      //   equals: "approved",
      // },
    },
  });

  const [product]: any = products;

  if (!product) return notFound();

  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label;

  const validUrls = product.images
    .map(({ image }: any) => (typeof image === "string" ? image : image?.url))
    .filter(Boolean) as string[];
  const productId = product.id;
  const userName = (product?.user as User)?.user_name;
  const userEmailName = (product?.user as User)?.email?.split("@")[0];
  const userId = (product?.user as User)?.id;
  const userImage = (product?.user as any)?.profileImage?.url;
  const likes = (product.likes as string[]).length;
  const isInitiallyLiked = product.likes.some(
    (like: any) => like.user?.id === user?.id
  );

  const getRelativeTime = (dateString: string): string => {
    const createdAt = new Date(dateString).getTime(); // Convert to timestamp (number)
    const now = new Date().getTime(); // Convert to timestamp (number)
    const diffInMs = now - createdAt; // Now both are numbers

    const diffInSec = Math.floor(diffInMs / 1000);
    const diffInMin = Math.floor(diffInSec / 60);
    const diffInHours = Math.floor(diffInMin / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInMonths / 12);

    if (diffInYears > 0)
      return ` ${diffInYears} Year${diffInYears > 1 ? "s" : ""} ago`;
    if (diffInMonths > 0)
      return ` ${diffInMonths} Month${diffInMonths > 1 ? "s" : ""} ago`;
    if (diffInDays > 0)
      return ` ${diffInDays} Day${diffInDays > 1 ? "s" : ""} ago`;
    if (diffInHours > 0)
      return ` ${diffInHours} Hour${diffInHours > 1 ? "s" : ""} ago`;
    if (diffInMin > 0)
      return ` ${diffInMin} Minute${diffInMin > 1 ? "s" : ""} ago`;
    return "Created just now";
  };

  return (
    <>
      <Loader />
      <Container>
        <div className="px-4">
          <div className="bg-card pt-4 md:mt-10 mb-24">
            {/* Product Card - Main container with card styling */}
            <div className="bg-card rounded-md shadow-lg card-border-enhanced overflow-hidden lg:mx-20 mt-8 md:mt-16">
              <div className="lg:p-14 p-4 md:flex gap-3 lg:gap-7">
                <div className="w-full md:w-[60%] mx-auto">
                  {/* Product images */}
                  <div className="rounded-md overflow-hidden">
                    <ImageSlider urls={validUrls} label={label} />
                  </div>

                  {/* Product Details - Card Content Area */}
                  <div className="bg-card backdrop-blur-sm rounded-md border border-border mt-6">
                    {/* Card Header - Product Title and Like Button */}
                    <div className="bg-card backdrop-blur-sm rounded-t-md lg:px-4 px-2 pt-4 border-b border-border">
                      <div className="mt-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                        <h1 className="heading-1 capitalize text-card-foreground">
                          {product?.name}
                        </h1>
                        {products[0]?.approvedForSale === "approved" && (
                          <ProductLikeButton
                            productId={productId}
                            initialLikes={likes}
                            isInitiallyLiked={isInitiallyLiked}
                            userId={user?.id ?? null}
                          />
                        )}
                      </div>
                    </div>

                    {/* Card Body - Main Content */}
                    <div className="lg:px-4 px-2 py-4">
                      <div className="flex mt-4 justify-between items-center">
                        <div className="flex items-center">
                          <div className="rounded-full w-10 h-10 overflow-hidden">
                            <Image
                              className="h-auto w-10 rounded-full"
                              src={userImage ?? "/png/avatar/2.png"}
                              alt=""
                              width={40}
                              height={40}
                            />
                          </div>
                          <Link prefetch={true}
                            className="ml-2 text-base md:text-xl first-letter:uppercase text-card-foreground"
                            href={`/users/${userName}`}
                          >
                            {userName ? userName : "Anonymous"}
                          </Link>
                        </div>
                        <div className="flex items-center flex-col">
                          <div className="flex gap-[2px] items-center">
                            {products[0]?.approvedForSale === "approved" ? (
                              <>
                                <Check
                                  aria-hidden="true"
                                  className="h-5 w-5 md:h-7 md:w-5 flex-shrink-0 text-green-500 font-semibold"
                                  style={{ strokeWidth: "5" }}
                                />
                                <p className="text-sm md:text-lg text-card-foreground">
                                  Verified
                                </p>
                              </>
                            ) : (
                              <>
                                {products[0]?.approvedForSale === "pending" && (
                                  <Icons.pending className="h-5 w-5 md:h-7 md:w-5" />
                                )}
                                {products[0]?.approvedForSale === "denied" && (
                                  <Icons.denied />
                                )}

                                <p className="text-sm md:text-lg text-white first-letter:uppercase">
                                  {products[0]?.approvedForSale as string}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <section className="mt-4">
                        <DescriptionToggle description={product.description} />
                      </section>
                      {products[0]?.approvedForSale === "approved" && (
                        <div className="mt-2 flex gap-3">
                          <div>
                            <StarRating user={user} productId={product.id} />
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between mt-4 text-muted-foreground">
                        <div>
                          {product.affiliated_with && (
                            <div>
                              Affiliated With :{" "}
                              <a
                                href={product.affiliated_with}
                                className="text-muted-foreground underline"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {product.affiliated_with.substring(0, 30) + "..."}
                              </a>
                            </div>
                          )}
                        </div>
                        <div className="text-sm bg-secondary text-muted-foreground px-2 py-1 rounded">
                          {" "}
                          {getRelativeTime(product.createdAt)}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer - Pricing and Actions */}
                    <div className="bg-card backdrop-blur-sm border-t card-border-enhanced px-4 pb-6 pt-4 rounded-b-md">
                      <div className="flex justify-between items-center pb-4">
                        <div className="font-bold text-3xl flex items-center gap-1 text-card-foreground">
                          {product.price === 0 ? (
                            <div className="px-4 py-1 rounded-full bg-gradient-to-r text-2xl font-bold uppercase tracking-wider shadow-xl border-2 border-white transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-2xl">
                              FREE
                            </div>
                          ) : (
                            product.price
                          )}
                          {product.price === 0 ? (
                            ""
                          ) : (
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              alt="Coin"
                              width={30}
                              height={31}
                              className="mt-[2px]"
                            />
                          )}
                        </div>
                        {product.product_type && (
                          <div className="ml-4 rounded bg-white/30 px-2 pb-[3px] md:px-2 text-card-foreground md:text-md uppercase">
                            {product.product_type}
                          </div>
                        )}
                      </div>
                      {product?.user.id !== user?.id && (
                        <BuyNowProductWrapper product={product} user={user} />
                      )}
                    </div>
                    {products[0]?.approvedForSale === "approved" && (
                      <div className="mt-4 bg-card rounded-md p-4 card-border-enhanced">
                        <AnimatedModelProduct
                          user={user}
                          productId={product.id}
                          product={product}
                        />
                      </div>
                    )}
                  </div>
                </div>
                {/* Card Side Gallery */}
                <ScrollArea className="hidden md:block md:w-[40%] h-[528px] md:h-[828px] bg-card rounded-md card-border-enhanced p-4">
                  <div className="flex flex-col gap-4">
                    {validUrls.map((url, i) => (
                      <div key={i} className="rounded-lg overflow-hidden">
                        <img
                          className="rounded-lg aspect-square object-cover"
                          src={url}
                          alt="Product image"
                          // width={410}
                          // height={410}
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                  <ScrollBar orientation="vertical" />
                </ScrollArea>
              </div>
            </div>
            {/* End of Product Card */}
          </div>

          {product?.user?.id !== user?.id && (
            <ProductReel
              href="/products"
              query={{ category: product.category, limit: 4 }}
              title={`Similar products`}
              subtitle={`Browse similar products just like '${product.name}'`}
              user={user}
            />
          )}
        </div>
      </Container>
    </>
  );
};

export default Page;