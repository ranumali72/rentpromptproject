"use client";

import { QueryValidator, TQueryValidator } from "@/lib/validators/query-validator";
import { Product , User} from "@/server/payload-types";
// import ProductListing from "./ProductListing"; // Commented out old component
import GlobalCard from "@/app/card"; // New global card component
import { useEffect, useState } from "react";
import axios from "axios";

import { PageHeader, SectionDivider } from "./ui/typography";

interface ProductReelProps {
  title: string
  subtitle?: string
  href?: string
  filters?: { [key: string]: string[] };
  query: TQueryValidator;
  user: User
}

const FALLBACK_LIMIT = 12; // Show more products for better scrolling experience

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query, filters, user } = props;
  // const [user, setUser] = useState();
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);



  useEffect(() => {
    setIsLoading(true);
    const fetchProducts = async () => {
      try {
        const result = await axios.post(`/api2/products`, {
          query: {
            ...query,
            filters: {
              ...filters,
            }
          }, 
          limit: query.limit ?? FALLBACK_LIMIT,
        });
        setData(result.data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [query, filters]);

  const products = data ? data?.items : [];
  // console.log("products+++", products, "isLoading:", isLoading, "data:", data);

  let map: (Product | null)[] = [];
// console.log("map=map",map);
// console.log("productsmap",products);



  if (products && products.length) {
    map = products;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }

  if (!isLoading && products.length === 0) {
    return (
      <div className="text-center text-white py-6">
        No items available, try another filter.
      </div>
    );
  }
  return (
    <section className="md:py-20 py-16">
      <div className="mb-8">
        <PageHeader
          title={title}
          subtitle={subtitle}
          titleLevel={3}
          titleVariant="default"
          className="space-y-1"
        />
      </div>

      {/* <div className="relative">
        <div className="mt-6 flex items-center w-full">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
            {map.map((product, i) => (
              <ProductListing
                key={`product-${i}`}
                product={product}
                index={i}
                user={user}
              />
            ))}
          </div>
        </div>
      </div> */}



      <SectionDivider variant="default" spacing="compact" />

      {/* PromptBase-style Horizontal Scrolling - 4 cards visible with hover space */}
      <div className="relative mt-10">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-6 pt-2 px-2 scroll-smooth">
          {map.map((product, i) => {
            if (!product) {
              return (
                <div
                  key={`product-placeholder-${i}`}
                  className="flex-none w-[calc(25%-12px)] min-w-[240px] h-[280px] bg-gray-200 animate-pulse rounded-lg"
                />
              )
            }

            // Process product images
            const validUrls = product?.images
              ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
              .filter(Boolean) as string[]

            // Process creator data for products (if available)
            const creatorData = (product as any).creator && typeof (product as any).creator === 'object'
              ? {
                  user_name: (product as any).creator.user_name,
                  id: (product as any).creator.id
                }
              : undefined

            // Process tags data for products (if available)
            const tagsData = (product as any).tags?.map((tag: any) =>
              typeof tag === 'string' ? tag : tag?.name || tag?.value
            ).filter(Boolean) as string[] || []

            return (
              <div key={`product-${i}`} className="flex-none w-[calc(25%-12px)] min-w-[240px]">
                <GlobalCard
                  id={product.id}
                  name={product.name}
                  description={product.description}
                  price={product.price}
                  images={validUrls}
                  listingCategory={product.listingCategory}
                  productCategory={product.productCategory}
                  isFeatured={product.isFeatured}
                  likes={product.likes?.length || 0}
                  likes_user_id={product.likes?.map((like: any) => like.user) || []}
                  rating={product.rating}
                  href={`/product/${product.slug}`}
                  user={user}
                  creator={creatorData}
                  createdAt={product.createdAt}
                  tags={tagsData}
                  className="h-full"
                />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  );
};

export default ProductReel;
