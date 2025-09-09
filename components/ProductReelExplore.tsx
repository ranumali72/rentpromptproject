"use client";

import { QueryValidator, TQueryValidator } from "@/lib/validators/query-validator";
import { Product , User} from "@/server/payload-types";
// import ProductListing from "./ProductListing"; // Commented out old component
import GlobalCard from "@/app/card"; // New global card component
import { useEffect, useState } from "react";
import axios from "axios";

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
    <section className={`${component === "rentplacePro" || "marketplace" ? "md:py-0 py-0" : "md:py-14 py-10"} w-full max-w-full`}>
      <div className="mb-6">
        {title ? (
          <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl">{title}</h3>
        ) : null}
        {subtitle ? (
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>

      {/* Simple Grid Layout - PromptBase style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-6 sm:gap-y-8 mt-6 w-full max-w-full overflow-hidden sm:overflow-visible min-w-0 px-6 sm:px-0">
            {map.map((product, i) => {
              if (!product) {
                return (
                  <div
                    key={`product-placeholder-${i}`}
                    className="h-[350px] w-full bg-secondary/20 animate-pulse rounded-lg"
                  />
                )
              }

              // Process product images
              const validUrls = product?.images
                ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
                .filter(Boolean) as string[]

              return (
                <div key={`product-${i}`} className="w-full min-w-0 overflow-hidden sm:overflow-visible flex-shrink-0 max-w-[calc(100vw-2rem)] sm:max-w-none">
                  <GlobalCard
                    id={product.id}
                    isProd={true}
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    images={validUrls}
                    // category={product.category}
                    listingCategory={product.listingCategory}
                    productCategory={product.productCategory}
                    isFeatured={product.isFeatured}
                    likes={product.likes?.length || 0}
                    likes_user_id={product.likes?.map((like: any) => like.user) || []}
                    rating={product.rating}
                    href={`/product/${product.slug}`}
                    user={user}
                  />
                </div>
              )
            })}
          </div>

    </section>
  );
};

export default ProductReel;
