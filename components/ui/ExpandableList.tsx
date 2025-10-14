"use client";
import React, { useState } from "react";
import GlobalCard from "@/app/card";
// import RentListing from "./rentListing";

const ExpandableList = ({ items, user }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const itemsToShow = isExpanded ? items : items.slice(0, 3);
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {itemsToShow.map((item, i) => {
          if (!item) return null

          console.log("likes>>>>>>>>>", item.likes?.length || 0);
          const likeArray = item?.likes?.map((likeUser: any) => likeUser?.user?.id) ?? [];
          console.log("likeArray>>>>>>>>>", likeArray || []);
          

          // Process rapp images
            const validUrls = item?.images
              ?.map(({ image }: any) => (typeof image === "string" ? image : image?.url))
              .filter(Boolean) as string[]

            // Process creator data
            const creatorData = typeof item.creator === 'object' && item.creator
              ? {
                  user_name: item.creator.user_name,
                  id: item.creator.id
                }
              : undefined

            // Process tags data
            const tagsData = item.tags?.map((tag: any) =>
              typeof tag === 'string' ? tag : tag?.name || tag?.value
            ).filter(Boolean) as string[]

          return (
            <GlobalCard
                  id={item.id}
                  name={item.name}
                  isProd={true}
                  description={item.description}
                  totalCost={item.totalCost}
                  price={item.price}
                  images={validUrls}
                  modelType={item.modelType}
                  modelName={typeof item.model === 'object' ? item.model?.name : item.model || ""}
                  // modelName={item.modelName}
                  isFeatured={item.isFeatured}
                  likes={item.likes?.length || 0}
                  likes_user_id={item?.likes?.map((likeUser: any) => likeUser?.user?.id) ?? []}
                  rating={item.rating}
                  href={`/ai-apps/${item.slug}`}
                  user={user}
                  creator={creatorData}
                  createdAt={item.createdAt}
                  tags={tagsData}
                  className="h-full"
                />
          )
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
