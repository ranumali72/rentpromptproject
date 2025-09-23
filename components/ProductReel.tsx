"use client";

import { QueryValidator, TQueryValidator } from "@/lib/validators/query-validator";
import { Product , User} from "@/server/payload-types";
import GlobalCard from "@/app/card";
import HorizontalScrollContainer from "./ui/HorizontalScrollContainer"; // Import the new component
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

const FALLBACK_LIMIT = 8; // Show 8 products for landing page

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query, filters, user } = props;
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const fetchProducts = async () => {
      try {
        console.log("ProductReel - Query limit:", query.limit);
        console.log("ProductReel - Full query:", query);
        
        const result = await axios.post(`/api2/products`, {
          query: {
            ...query,
            filters: {
              ...filters,
            },
            limit: query.limit ?? FALLBACK_LIMIT,
          },
        });
        
        console.log("ProductReel - API Response items count:", result.data?.items?.length);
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

  let map: (Product | null)[] = [];

  if (products && products.length) {
    // Force limit to 8 for landing page
    map = products.slice(0, 8);
  } else if (isLoading) {
    map = new Array<null>(8).fill(null);
  }

  if (!isLoading && products.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-6">
        No items available, try another filter.
      </div>
    );
  }

  return (
    <section className="py-8 sm:py-16 md:py-20">
      <div className="mb-6 sm:mb-8">
        <PageHeader
          title={title}
          subtitle={subtitle}
          titleLevel={3}
          titleVariant="default"
          className="space-y-1"
        />
      </div>

      <SectionDivider variant="default" spacing="compact" />

      {/* Redesigned Horizontal Scroller */}
      <div className="mt-4">
        <div className="relative bg-background">
          <HorizontalScrollContainer
            cardWidth={300}
            gap={16}
            showGradients={true}
            autoScroll={true}
            autoScrollSpeed={0.8}
            pauseOnHover={true}
            className="relative"
          >
          {map.map((product, i) => {
            if (!product) {
              return (
                <div
                  key={`product-placeholder-${i}`}
                  className="flex-none w-[200px] min-w-[200px] sm:w-[300px] sm:min-w-[300px] h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50 horizontal-scroll-item"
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
              <div key={`product-${i}`} className="flex-none w-[200px] min-w-[200px] sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item">
                <GlobalCard
                  id={product.id}
                  isProd={true}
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
          </HorizontalScrollContainer>
        </div>
      </div>
    </section>
  );
};

export default ProductReel;
