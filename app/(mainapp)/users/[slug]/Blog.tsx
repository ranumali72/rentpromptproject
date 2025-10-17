"use client";

import Link from "next/link";
import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Newspaper } from "lucide-react";
import { Media } from "@/server/payload-types";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { useRouter } from "next/navigation";
import GlobalCard from "@/app/card";

const bgColors = [
  "bg-custom-bg4",
  "bg-custom-bg5",
  "bg-custom-bg6",
  "bg-custom-bg1",
  "bg-custom-bg2",
  "bg-custom-bg3",
];

const Blog = ({ blogs, user }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const blogsToShow = isExpanded ? blogs : blogs.slice(0, 3);
  const router = useRouter();

  const placeholderImg =
    "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";

const renderImage = (image: string | Media | undefined) => {
 
  if (typeof image === "string") {
    return (
      <img
        src={image || placeholderImg}
        alt="Blog Image"
        loading="lazy"
        onError={(e) => {
          (e.target as HTMLImageElement).src = placeholderImg;
        }}
      />
    );
  }

  if (image?.sizes?.thumbnail?.url) {
    return (
      <img
        src={image.sizes.thumbnail.url}
        alt="Blog Image"
        loading="lazy"
        onError={(e) => {
          (e.target as HTMLImageElement).src = placeholderImg;
        }}
      />
    );
  }

  // ✅ Always return placeholder if nothing valid
  return (
    <img
      src={placeholderImg}
      alt="Blog Image"
      loading="lazy"
    />
  );
};


  return (
    <>
      <div className="flex gap-2 items-center">
        {/* <Rocket className="w-5 h-5 sm:w-6 sm:h-6" /> */}
        <Newspaper className="w-5 h-5 sm:w-6 sm:h-6" />
        <div className="sm:text-3xl text-lg font-medium">Blogs</div>
      </div>
      <div>
      {blogs?.length !== 0 ? (
        <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {blogsToShow?.map((blog) => (
          <GlobalCard
            key={blog.id}
            id={blog.id}
            showCostInfo={false}
            name={blog.title}
            description={blog.content.substring(0, 250) + "..."}
            isBlog={true}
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
            profilecard={true}
          />

        ))}
      </div>
      ) : (
        <p className="text-gray-200">No Blogs yet.</p>
      )}

      {blogs.length > 3 && (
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
    </>
  );
};

export default Blog;
