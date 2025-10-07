"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import GlobalCard from "@/app/card";

const CommunityBlog = () => {
  const [loading, setLoading] = useState(true);
  const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getFeaturedBlogs`, {
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (res.ok) {
          const { data } = await res.json();
          setFilteredBlogs(data);
        }
      } catch (error) {
        console.error("Failed to fetch featured blogs", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) {
    return <div className="text-center text-foreground">Loading...</div>;
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-24">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 mb-8 sm:mb-12 text-center md:text-left">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium text-[hsl(var(--foreground))]">
          Featured Blogs
        </h2>
        <Link prefetch href="/blog">
          <button className="w-full sm:w-auto bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-[hsl(var(--primary-foreground))] font-semibold py-2.5 px-5 rounded-full text-sm sm:text-base md:text-lg transition-transform transform hover:scale-105 hover:brightness-110 shadow-md">
            READ MORE →
          </button>
        </Link>
      </div>

      <div className="grid gap-5 sm:gap-6 md:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {filteredBlogs.slice(0, 4).map(blog => {
          const imageSrc =
            blog.images?.[0]?.image?.sizes?.thumbnail?.url ||
            blog.images?.[0]?.image?.url ||
            `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;

          return (
            <div key={blog.id} className="h-full w-full max-w-[420px] mx-auto">
              <GlobalCard
                id={blog.id}
                showCostInfo={false}
                name={blog.title}
                description={`${blog.content?.substring(0, 250) ?? ""}...`}
                isBlog
                images={imageSrc}
                isFeatured={blog.isFeatured}
                href={`/blog/${blog.slug}`}
                createdAt={blog.createdAt}
                time={blog.time}
                tags={blog.tags?.split(",").map(tag => tag.trim())}
                category={blog.tags?.split(",")[0]}
                className="h-full overflow-hidden rounded-2xl"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CommunityBlog;
