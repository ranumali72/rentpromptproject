"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import { useEffect, useState } from "react";
import axios from "axios";
import GlobalCard from "@/app/card";
import HorizontalScrollContainer from "./ui/HorizontalScrollContainer"; // Import the new component
import { PageHeader, SectionDivider } from "./ui/typography";

interface RappReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  query: TQueryValidator;
  user: User;
  description?: string;
}

const FALLBACK_LIMIT = 8; // Show 8 AI apps for landing page

const RappReel = (props: RappReelProps) => {
    const { title, subtitle, href, query, user, description } = props;
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  //const scrollRef = useRef(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const handleItemClick = (rapp) => {
    // Handle item click if needed
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        console.log("RappReel - Query limit:", query.limit);
        console.log("RappReel - Full query:", query);

        const result = await axios.post(`/api2/rapps`, {
          query: {
            ...query,
            limit: query.limit,
            sort: query.sort,
          },
        });

        console.log("RappReel - API Response items count:", result.data?.items?.length);
        setData(result.data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [query]);

  // Fix: The API returns { items: [...] } for rapps
  const rapps = data ? data?.items : [];
  let map: (Rapp | null)[] = [];

  if (rapps && rapps.length) {
    // Force limit to 8 for landing page
    map = rapps.slice(0, 8);
  } else if (isLoading) {
    map = new Array<null>(8).fill(null);
  }

 if (!isLoading && error) {
    return (
      <div className="text-center text-white py-6">
        Error: {error}
      </div>
    );
  }

  if (!isLoading && rapps.length === 0) {
    return (
      <div className="text-center text-white py-6">
        No apps available, try another filter.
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
          {map.map((rapp, i) => {
            if (!rapp) {
              return (
                <div
                  key={`rapp-placeholder-${i}`}
                  className="flex-none w-[200px] min-w-[200px] sm:w-[300px] sm:min-w-[300px] h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50 horizontal-scroll-item"
                />
              )
            }

            // Process rapp images
            const validUrls = rapp?.images
              ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
              .filter(Boolean) as string[]

            // Process creator data
            const creatorData = typeof rapp.creator === 'object' && rapp.creator
              ? {
                  user_name: rapp.creator.user_name,
                  id: rapp.creator.id
                }
              : undefined

            // Process tags data
            const tagsData = rapp.tags?.map((tag: any) =>
              typeof tag === 'string' ? tag : tag?.name || tag?.value
            ).filter(Boolean) as string[]

            return (
              <div key={`rapp-${i}`} className="flex-none w-[200px] min-w-[200px] sm:w-[300px] sm:min-w-[300px] horizontal-scroll-item">
                <GlobalCard
                  id={rapp.id}
                  name={rapp.name}
                  isProd={true}
                  description={rapp.description}
                  totalCost={rapp.totalCost}
                  price={rapp.price}
                  images={validUrls}
                  modelType={rapp.modelType}
                  // modelName={typeof rapp.model === 'object' ? rapp.model?.name : rapp.model || ""}
                  modelName={rapp.modelName}
                  isFeatured={rapp.isFeatured}
                  likes={rapp.likes?.length || 0}
                  likes_user_id={rapp.likes?.map((like: any) => like.user) || []}
                  rating={rapp.rating}
                  href={`/ai-apps/${rapp.slug}`}
                  user={user}
                  creator={creatorData}
                  createdAt={rapp.createdAt}
                  tags={tagsData}
                  onClick={() => handleItemClick(rapp)}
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

export default RappReel;