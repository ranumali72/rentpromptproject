import { PRODUCT_CATEGORIES } from "@/constants";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import { Product, User } from "@/server/payload-types";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../../lib/payload-utils";
import Loader from "@/components/Loader";
import Container from "@/components/ui/container";
import { Metadata, ResolvingMetadata } from "next";
import ProductDetailsClient from "@/components/ProductDetailsClient";
import ProductReel from "@/components/ProductReel";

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