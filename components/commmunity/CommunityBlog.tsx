"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CardContainer } from "@/components/ui/3d-card";
import { Button } from "@/components/ui/button";
import GlobalCard from "@/app/card";
import { useRouter } from "next/navigation";

const CommunityBlog = () => {
  const [loading, setLoading] = useState(true);
  const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getFeaturedBlogs`,
          {
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );
        if (res.ok) {
          const { data } = await res.json();
          setFilteredBlogs(data);
        }
      } catch {}
      setLoading(false);
    };
    fetchBlogs();
  }, []);

  if (loading) {
  return (
    <div className="pb-12 md:pb-24 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-10">
        {/* Title skeleton */}
        <div className="h-10 w-48 bg-gray-300 rounded animate-pulse"></div>
        
        {/* Button skeleton */}
        <div className="h-12 w-32 bg-gray-300 rounded-full animate-pulse"></div>
      </div>

      <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-card-responsive rounded-lg shadow-md border border-border overflow-hidden">
            {/* Image skeleton */}
            <div className="w-full h-48 bg-gray-300 animate-pulse"></div>
            
            <div className="p-4">
              {/* Tags skeleton */}
              <div className="flex gap-2 mb-2">
                <div className="h-6 w-16 bg-gray-300 rounded-full animate-pulse"></div>
                <div className="h-6 w-20 bg-gray-300 rounded-full animate-pulse"></div>
              </div>

              {/* Title skeleton */}
              <div className="mb-2">
                <div className="h-6 w-3/4 bg-gray-300 rounded animate-pulse mb-2"></div>
               
              </div>

              {/* Description skeleton */}
              <div className="mb-3">
                <div className="h-4 w-full bg-gray-300 rounded animate-pulse mb-2"></div>
               
                <div className="h-4 w-2/3 bg-gray-300 rounded animate-pulse"></div>
              </div>

              {/* Date and read time skeleton */}
              <div className="flex justify-between items-center mb-3">
                <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
                <div className="h-4 w-16 bg-gray-300 rounded animate-pulse"></div>
              </div>

              {/* Button skeleton */}
              <div className="h-10 w-full bg-gray-300 rounded-lg animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

  return (
    <div className="pb-12 md:pb-24 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-3xl md:text-4xl font-medium text-secondary-foreground">
          Featured Blogs
        </h2>
        <Link prefetch href="/blog">
          <Button
            className="bg-primary
             text-[hsl(var(--primary-foreground))] font-semibold 
             py-2.5 px-4 rounded-full text-sm md:text-lg 
             transition-transform transform hover:scale-105 hover:brightness-110 shadow-md"
          >
           EXPLORE MORE →
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ">
        {filteredBlogs.slice(0, 4).map((blog) => (
          <GlobalCard
            key={blog.id}
            id={blog.id}
            showCostInfo={false}
            name={blog.title}
            description={blog.content.substring(0, 250) + "..."}
            isBlog={true}
            images={blog.images}
            isFeatured={blog.isFeatured}
            href={`/blog/${blog.slug}`}
            createdAt={blog.createdAt}
            time={blog.time}
            tags={blog.tags?.split(",").map((tag) => tag.trim())}
            category={blog.tags?.split(",")[0]}
            customButtonText="Read More"
            className="bg-card-responsive"
            productCard={true}
          />
        ))}
      </div>
    </div>
  );
};

export default CommunityBlog;
