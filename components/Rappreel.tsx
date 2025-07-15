"use client";

import { TQueryValidator } from "@/lib/validators/query-validator";
import { Rapp, User } from "@/server/payload-types";
import { useEffect, useState } from "react";
import axios from "axios";
// import RappListing from "./RappListing"; // Commented out old component
import GlobalCard from "@/app/card"; // New global card component
import { PageHeader, SectionDivider } from "./ui/typography";

interface RappReelProps {
  title: string;
  subtitle?: string;
  href?: string;
  query: TQueryValidator;
  user: User;
  description?: string;
}

const FALLBACK_LIMIT = 12; // Show more AI apps for better scrolling experience

const RappReel = (props: RappReelProps) => {
  const { title, subtitle, href, query, user, description } = props;
  // const [user, setUser] = useState();
  const [data, setData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);

  const handleItemClick = (rapp) => {
    // Handle item click if needed
  };

  //----------------- Fetching Logged in User -----------------
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);

        const result = await axios.post(`/api2/rapps`, {
          query,
          limit: query.limit,
          sort: query.sort,
        });

        setData(result.data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Fix: The API returns { items: [...] } for rapps
  const rapps = data ? data?.items : [];
  // console.log("rapps+++", rapps, "isLoading:", isLoading, "data:", data);

  let map: (Rapp | null)[] = [];

  if (rapps && rapps.length) {
    map = rapps;
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null);
  }



  return (
    <section className="md:py-14 py-10">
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

      {/* PromptBase-style Horizontal Scrolling - 4 cards visible */}
      <div className="relative mt-6">
        <div className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth">
          {map.map((rapp, i) => {
            if (!rapp) {
              return (
                <div
                  key={`rapp-placeholder-${i}`}
                  className="flex-none w-[calc(25%-18px)] min-w-[250px] h-[350px] bg-gray-200 animate-pulse rounded-lg"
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
              <div key={`rapp-${i}`} className="flex-none w-[calc(25%-18px)] min-w-[250px]">
                <GlobalCard
                  id={rapp.id}
                  name={rapp.name}
                  description={rapp.description}
                  totalCost={rapp.totalCost}
                  price={rapp.price}
                  images={validUrls}
                  modelType={rapp.modelType}
                  modelName={typeof rapp.model === 'object' ? rapp.model?.name : rapp.model || ""}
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
        </div>
      </div>
    </section>
  );
};

export default RappReel;
