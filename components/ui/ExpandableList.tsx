"use client";
import React, { useState } from "react";
import GlobalCard from "@/app/card";

const ExpandableList = ({ items, user }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const itemsToShow = isExpanded ? items : items.slice(0, 3);
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {itemsToShow.map((item, i) => {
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
          
          const isliked = item.likes_user_id.includes(user?.id)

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
              key={`rapp-${i}`}
              id={item.id}
              name={item.name}
              isProd={true}
              isAiApp={true}
              description={item.description}
              totalCost={item.totalCost}
              price={item.price}
              images={validUrls}
              modelType={item.modelType}
              modelName={modelNameValue}
              isFeatured={item.isFeatured}
              likes={item.likesCount || 0}
              likes_length= {item.likes_length}
              likes_user_id={item.likes_user_id}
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
      {items.length > 3 && (
        <div className="text-center mt-6 flex items-center justify-center">
          <div className="flex-grow border-t border-gray-300"></div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-white font-bold cursor-pointer mx-4"
          >
            {isExpanded ? "▲ View Less" : "▼ View More"}
          </button>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
      )}
    </div>
  );
};

export default ExpandableList;
