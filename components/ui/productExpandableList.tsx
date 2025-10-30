"use client";
import React, { useState } from "react";
import GlobalCard from "@/app/card";

const ProductExpandableList = ({ items, user }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const itemsToShow = isExpanded ? items : items.slice(0, 3);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {itemsToShow.map((item, i) => {
          if (!item) return null
          
          const isliked = item.likes_user_id.includes(user?.id)

          return (
            <GlobalCard
              key={`product-${i}`}
              id={item.id}
              name={item.name}
              isProd={true}
              description={item.description}
              price={item.price}
              images={item.images}
              category={item.category}
              listingCategory={item.listingCategory}
              productCategory={item.productCategory}
              isFeatured={item.isFeatured}
              likes={item.likesCount || 0}
              likes_length= {item.likes_length}
              likes_user_id={item.likes_user_id}
              rating={item.rating}
              href={`/product/${item.slug}`}
              user={user}
              productCard={true}
              isLiked={isliked}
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

export default ProductExpandableList;
