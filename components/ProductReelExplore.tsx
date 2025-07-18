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
  component?: string;
  handleClearFilters?:any
}

const FALLBACK_LIMIT = 4;

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query, filters, user, component,handleClearFilters } = props;
  // console.log("<==! filters !==>",filters)
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // handleClearFilters()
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
        setData(result?.data);
        console.log("result products==>",result?.data)
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [query, filters]);

  const products = data ? data?.items : [];
  let map: (Product | null)[] = [];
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
    <section className={`${component === "rentplacePro" || "marketplace" ? "md:py-0 py-0" : "md:py-14 py-10"}`}>
      <div className="mb-6">
        <PageHeader
          title={title}
          subtitle={subtitle}
          titleLevel={3}
          titleVariant="default"
          className="space-y-1"
        />
      </div>

      <SectionDivider variant="default" spacing="compact" />

      {/* Grid Layout - Compact cards with better spacing */}
      <div className="relative mt-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {map.map((product, i) => {
            if (!product) {
              return (
                <div
                  key={`product-placeholder-${i}`}
                  className="w-full h-[350px] bg-gray-200 animate-pulse rounded-lg"
                />
              )
            }

            // Process product images
            const validUrls = product?.images
              ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
              .filter(Boolean) as string[]

            // Process creator data (products may not have creator field)
            const creatorData = typeof (product as any).creator === 'object' && (product as any).creator
              ? {
                  user_name: (product as any).creator.user_name,
                  id: (product as any).creator.id
                }
              : undefined

            // Process tags data (products may not have tags field)
            const tagsData = (product as any).tags?.map((tag: any) =>
              typeof tag === 'string' ? tag : tag?.name || tag?.value
            ).filter(Boolean) as string[]

            return (
              <GlobalCard
                key={`product-${i}`}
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
                createdAt={(product as any).createdAt}
                tags={tagsData}
                className="h-full w-full"
              />
            )
          })}
        </div>
      </div>

    </section>
  );
};

export default ProductReel;
