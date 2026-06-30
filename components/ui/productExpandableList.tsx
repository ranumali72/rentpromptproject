"use client";
import React, { useState } from "react";
import GlobalCard from "@/app/card";
import { Loader2, Package } from "lucide-react";
import { useMyLikes, getCachedLikeCount } from "@/hooks/useMyLikes";

const ProductExpandableList = ({ initialItems, user, totalDocs, userId, apiEndpoint }) => {
  const [items, setItems] = useState(initialItems || []);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialItems?.length < totalDocs);

  // Per-user liked state (products), fetched from the uncached my-likes endpoint.
  const likedSet = useMyLikes(
    "products",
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
          if (!item) return null

          const isliked = likedSet.has(String(item.id))

          return (
            <GlobalCard
              key={`product-${item.id}-${i}`}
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
              likes={getCachedLikeCount("products", item.id) ?? (item.likesCount || 0)}
              likes_length= {item.likes_length}
              rating={item.rating}
              href={`/product/${item.slug}`}
              user={user}
              productCard={true}
              isLiked={isliked}
            />
          )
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

export default ProductExpandableList;
