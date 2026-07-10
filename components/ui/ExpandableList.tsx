"use client";
import React, { useState } from "react";
import GlobalCard from "@/app/card";
import { Loader2, Rocket } from "lucide-react";
import { useMyLikes, getCachedLikeCount } from "@/hooks/useMyLikes";

const ExpandableList = ({ initialItems, user, totalDocs, userId, apiEndpoint }) => {
  const [items, setItems] = useState(initialItems || []);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialItems?.length < totalDocs);

  // Per-user liked state (apps), fetched from the uncached my-likes endpoint.
  const likedSet = useMyLikes(
    "rapps",
    Array.isArray(items) ? items.map((it: any) => it?.id) : []
  );

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const res = await fetch(`${apiEndpoint}/${userId}?page=${nextPage}&limit=12`);
      const data = await res.json();
      
      if (data.docs && data.docs.length > 0) {
        setItems((prev: any) => [...prev, ...data.docs]);
        setPage(nextPage);
        setHasMore(data.hasNextPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more items:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map((item, i) => {
          if (!item) return null;

          const validUrls = (item?.images ?? [])
            .map((entry: any) => {
              if (!entry) return null;

              if (typeof entry === "string") return entry;

              if (typeof entry?.url === "string") return entry.url;
              if (typeof entry?.image === "string") return entry.image;

              const imageObj = entry?.image;
              if (typeof imageObj?.url === "string") return imageObj.url;

              const sizes = imageObj?.sizes ?? entry?.sizes;
              const sizeUrl =
                sizes?.card?.url ??
                sizes?.thumbnail?.url ??
                sizes?.preview?.url;
              if (typeof sizeUrl === "string") return sizeUrl;

              return null;
            })
            .filter(
              (url: any): url is string =>
                typeof url === "string" && url.length > 0
            );
          
          const isliked = likedSet.has(String(item.id))

          const modelNameValue =
              typeof item.model === "object" && item.model
                ? item.model?.name
                : (item as any).modelName ?? item.model ?? "";

          // Process creator data
          const creatorData =
            typeof item.creator === "object" && item.creator
              ? {
                  user_name: item.creator.user_name,
                  id: item.creator.id,
                }
              : undefined;

          // Process tags data
          const tagsData = item.tags
            ?.map((tag: any) =>
              typeof tag === "string" ? tag : tag?.name || tag?.value
            )
            .filter(Boolean) as string[];

          return (
            <GlobalCard
              key={`rapp-${item.id}-${i}`}
              id={item.id}
              name={item.name}
              isProd={true}
              isAiApp={true}
              description={item.description}
              totalCost={item.totalCost}
              price={item.price}
              costPerSecond={item.costPerSecond}
              commission={item.commission}
              settings={item.settings}
              appCost={item.appCost}
              images={validUrls}
              modelType={item.modelType}
              modelName={modelNameValue}
              isFeatured={item.isFeatured}
              likes={getCachedLikeCount("rapps", item.id) ?? (item.likesCount || 0)}
              likes_length= {item.likes_length}
              rating={item.rating}
              href={`/ai-apps/${item.slug}`}
              user={user}
              creator={creatorData}
              createdAt={item.createdAt}
              tags={tagsData}
              className="h-full"
              productCard={true}
              isLiked={isliked}
            />
          );
        })}
      </div>
      
      {hasMore && (
        <div className="text-center mt-6 flex items-center justify-center">
          <div className="flex-grow border-t border-gray-300"></div>
          <button
            onClick={loadMore}
            disabled={loading}
            className="text-white font-bold cursor-pointer mx-4 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 spin-animation" /> : "▼ View More"}
          </button>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
      )}
    </div>
  );
};

export default ExpandableList;
