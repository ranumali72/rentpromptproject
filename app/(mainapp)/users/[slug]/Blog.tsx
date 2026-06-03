"use client";

import React, { useState } from "react";
import { Loader2, Newspaper } from "lucide-react";
import { Media } from "@/server/payload-types";
import { useRouter } from "next/navigation";
import GlobalCard from "@/app/card";

const Blog = ({ initialItems, user, totalDocs, userId, apiEndpoint }) => {
  const [items, setItems] = useState(initialItems || []);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialItems?.length < totalDocs);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const res = await fetch(`${apiEndpoint}/${userId}?page=${nextPage}&limit=10`);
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

  const placeholderImg =
    "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";

  return (
    <>
      <div className="flex gap-2 items-center">
        {/* <Rocket className="w-5 h-5 sm:w-6 sm:h-6" /> */}
        <Newspaper className="w-5 h-5 sm:w-6 sm:h-6" />
        <div className="sm:text-3xl text-lg font-medium">Blogs</div>
      </div>
      <div>
      {items?.length !== 0 ? (
        <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items?.map((blog) => (
          <GlobalCard
            key={`blog-${blog.id}`}
            id={blog.id}
            showCostInfo={false}
            name={blog.title}
            description={blog.content.substring(0, 250) + "..."}
            isBlog={true}
            likes={blog.likeCount || 0}
            isLiked={blog.isLiked}
            images={
              blog.images?.[0]?.image?.sizes?.thumbnail?.url ||
              blog.images?.[0]?.image?.url || placeholderImg
            }
            isFeatured={blog.isFeatured}
            href={`/blog/${blog.slug}`}
            createdAt={blog.createdAt}
            time={blog.time}
            tags={blog.tags?.split(",").map((tag) => tag.trim())}
            category={blog.tags?.split(",")[0]}
            // profilecard={true}
            productCard={true}
          />

        ))}
      </div>
      ) : (
        <p className="text-gray-200">No Blogs yet.</p>
      )}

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
    </>
  );
};

export default Blog;
